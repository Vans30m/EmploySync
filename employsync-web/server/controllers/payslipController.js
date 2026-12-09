import Payslip from '../models/Payslip.js';
import Employee from '../models/Employee.js';
import Attendance from '../models/Attendance.js';
import { logAudit } from '../utils/audit.js';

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

    await logAudit({
      req,
      action: 'PAYSLIP_CREATED',
      targetType: 'Payslip',
      details: `Generated payslip for ${month}/${year} (Net: $${netSalary})`,
    });

    return res.status(201).json(payslip);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const bulkCreatePayslips = async (req, res) => {
  try {
    const monthNum = Number(req.body.month);
    const yearNum = Number(req.body.year);
    if (!monthNum || monthNum < 1 || monthNum > 12 || !yearNum) {
      return res.status(400).json({ message: 'Valid month (1-12) and year are required' });
    }

    const startDate = new Date(yearNum, monthNum - 1, 1);
    const endDate = new Date(yearNum, monthNum, 0, 23, 59, 59, 999);

    const [activeEmployees, existingPayslips, monthAttendance] = await Promise.all([
      Employee.find({ isDeleted: false, employmentStatus: 'active' }),
      Payslip.find({ month: monthNum, year: yearNum }).select('employeeId'),
      Attendance.find({ date: { $gte: startDate, $lte: endDate } }).select(
        'employeeId status dayType'
      ),
    ]);

    const existingSet = new Set(existingPayslips.map((p) => String(p.employeeId)));
    const attendanceByEmp = new Map();
    for (const rec of monthAttendance) {
      const key = String(rec.employeeId);
      if (!attendanceByEmp.has(key)) attendanceByEmp.set(key, []);
      attendanceByEmp.get(key).push(rec);
    }

    const toCreate = [];
    for (const emp of activeEmployees) {
      if (existingSet.has(String(emp._id))) continue;

      const records = attendanceByEmp.get(String(emp._id)) || [];
      const dailyRate = (Number(emp.basicSalary) || 0) / 30;
      let attendanceDeduction = 0;

      for (const rec of records) {
        if (rec.status === 'absent') {
          attendanceDeduction += dailyRate;
        } else if (rec.dayType === 'half_day') {
          attendanceDeduction += dailyRate * 0.5;
        } else if (rec.dayType === 'short_day') {
          attendanceDeduction += dailyRate * 0.75;
        }
      }

      const basic = Number(emp.basicSalary) || 0;
      const allow = Number(emp.allowances) || 0;
      const ded = Math.round((Number(emp.deductions) || 0) + attendanceDeduction);
      const netSalary = Math.max(0, basic + allow - ded);

      toCreate.push({
        employeeId: emp._id,
        month: monthNum,
        year: yearNum,
        basicSalary: basic,
        allowances: allow,
        deductions: ded,
        netSalary,
      });
    }

    const created = toCreate.length > 0 ? await Payslip.insertMany(toCreate) : [];

    await logAudit({
      req,
      action: 'BULK_PAYROLL_RUN',
      targetType: 'Payslip',
      details: `Bulk payroll for ${monthNum}/${yearNum}: generated ${created.length}, skipped ${activeEmployees.length - created.length}`,
    });

    return res.status(201).json({
      createdCount: created.length,
      skippedCount: activeEmployees.length - created.length,
      payslips: created,
    });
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

