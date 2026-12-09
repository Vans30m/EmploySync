import Asset from '../models/Asset.js';
import Employee from '../models/Employee.js';
import { logAudit } from '../utils/audit.js';

export const getAssets = async (req, res) => {
  try {
    if (req.session.role === 'admin') {
      const assets = await Asset.find()
        .sort({ createdAt: -1 })
        .populate('employeeId', 'firstName lastName department isDeleted employmentStatus');
      return res.json(assets);
    }

    const employee = await Employee.findOne({ userId: req.session.userId });
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    const assets = await Asset.find({ employeeId: employee._id }).sort({ createdAt: -1 });
    return res.json(assets);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const createAsset = async (req, res) => {
  try {
    const { name, category = 'laptop', serialNumber = '', employeeId, notes = '' } = req.body;
    if (!name || !employeeId) {
      return res.status(400).json({ message: 'Asset name and employee are required' });
    }

    const asset = await Asset.create({
      name,
      category,
      serialNumber,
      employeeId,
      notes,
      status: 'assigned',
      assignedAt: new Date(),
    });

    const populated = await Asset.findById(asset._id).populate(
      'employeeId',
      'firstName lastName department isDeleted employmentStatus'
    );

    const empName = populated.employeeId
      ? `${populated.employeeId.firstName} ${populated.employeeId.lastName}`
      : employeeId;
    await logAudit({
      req,
      action: 'ASSET_ASSIGNED',
      targetType: 'Asset',
      details: `Assigned ${name}${serialNumber ? ` (${serialNumber})` : ''} to ${empName}`,
    });

    return res.status(201).json(populated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const returnAsset = async (req, res) => {
  try {
    const asset = await Asset.findByIdAndUpdate(
      req.params.id,
      { status: 'returned', returnedAt: new Date() },
      { new: true }
    ).populate('employeeId', 'firstName lastName department isDeleted employmentStatus');

    if (!asset) {
      return res.status(404).json({ message: 'Asset not found' });
    }

    const empName = asset.employeeId
      ? `${asset.employeeId.firstName} ${asset.employeeId.lastName}`
      : 'Employee';
    await logAudit({
      req,
      action: 'ASSET_RETURNED',
      targetType: 'Asset',
      details: `Marked ${asset.name} as returned from ${empName}`,
    });

    return res.json(asset);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const deleteAsset = async (req, res) => {
  try {
    const asset = await Asset.findByIdAndDelete(req.params.id);
    if (!asset) {
      return res.status(404).json({ message: 'Asset not found' });
    }
    await logAudit({
      req,
      action: 'ASSET_DELETED',
      targetType: 'Asset',
      details: `Removed asset record: ${asset.name}`,
    });
    return res.json({ message: 'Asset deleted' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

