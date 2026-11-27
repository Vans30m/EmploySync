import Payslip from '../models/Payslip.js';
import Employee from '../models/Employee.js';

export const createPayslip = async (req, res) => {
  try {
    const { employeeId, month, year, basicSalary, allowances = 0, deductions = 0 } = req.body;
    const basic = Number(basicSalary) || 0;
    const allow = Number(allowances) || 0;
    const ded = Number(deductions) || 0;
    const netSalary = basic + allow - ded;

    const payslip = await Payslip.create({
      employeeId,
      month: Number(month),
      year: Number(year),
      basicSalary: basic,
      allowances: allow,
      deductions: ded,
      netSalary,
    });

    return res.status(201).json(payslip);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getPayslips = async (req, res) => {
  try {
    if (req.session.role === 'admin') {
      const payslips = await Payslip.find()
        .sort({ year: -1, month: -1, createdAt: -1 })
        .populate('employeeId', 'firstName lastName email department position');
      return res.json(payslips);
    }

    const employee = await Employee.findOne({ userId: req.session.userId });
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    const payslips = await Payslip.find({ employeeId: employee._id }).sort({
      year: -1,
      month: -1,
      createdAt: -1,
    });
    return res.json({ data: payslips });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getPayslipById = async (req, res) => {
  try {
    const payslip = await Payslip.findById(req.params.id).populate(
      'employeeId',
      'firstName lastName email department position'
    );
    if (!payslip) {
      return res.status(404).json({ message: 'Payslip not found' });
    }
    return res.json(payslip);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

