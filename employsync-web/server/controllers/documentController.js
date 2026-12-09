import Document from '../models/Document.js';
import Employee from '../models/Employee.js';

export const getDocuments = async (req, res) => {
  try {
    if (req.session.role === 'admin') {
      const filter = {};
      if (req.query.employeeId) {
        filter.employeeId = req.query.employeeId;
      }
      const docs = await Document.find(filter)
        .select('-dataUrl')
        .sort({ createdAt: -1 })
        .populate('employeeId', 'firstName lastName department');
      return res.json(docs);
    }

    const employee = await Employee.findOne({ userId: req.session.userId });
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    const docs = await Document.find({ employeeId: employee._id })
      .select('-dataUrl')
      .sort({ createdAt: -1 });
    return res.json(docs);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const uploadDocument = async (req, res) => {
  try {
    const { employeeId, title, category = 'other', fileName, mimeType, fileSize, dataUrl } = req.body;
    if (!title || !fileName || !mimeType || !dataUrl) {
      return res.status(400).json({ message: 'Title and file data are required' });
    }
    if (dataUrl.length > 7_000_000) {
      return res.status(400).json({ message: 'File size exceeds 5MB limit' });
    }

    let targetEmployeeId = employeeId;
    if (req.session.role !== 'admin') {
      const employee = await Employee.findOne({ userId: req.session.userId });
      if (!employee) {
        return res.status(404).json({ message: 'Employee not found' });
      }
      targetEmployeeId = employee._id;
    } else if (!targetEmployeeId) {
      return res.status(400).json({ message: 'Employee is required' });
    }

    const doc = await Document.create({
      employeeId: targetEmployeeId,
      title,
      category,
      fileName,
      mimeType,
      fileSize: Number(fileSize) || 0,
      dataUrl,
    });

    const populated = await Document.findById(doc._id)
      .select('-dataUrl')
      .populate('employeeId', 'firstName lastName department');
    return res.status(201).json(populated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getDocumentById = async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ message: 'Document not found' });
    }

    if (req.session.role !== 'admin') {
      const employee = await Employee.findOne({ userId: req.session.userId });
      if (!employee || String(doc.employeeId) !== String(employee._id)) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    return res.json(doc);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const deleteDocument = async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ message: 'Document not found' });
    }

    if (req.session.role !== 'admin') {
      const employee = await Employee.findOne({ userId: req.session.userId });
      if (!employee || String(doc.employeeId) !== String(employee._id)) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    await doc.deleteOne();
    return res.json({ message: 'Document deleted' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

