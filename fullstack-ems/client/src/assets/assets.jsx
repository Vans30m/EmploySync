export const departments = [
  'Engineering',
  'Human Resources',
  'Finance',
  'IT Support',
  'Marketing',
  'Sales',
  'Operations',
  'Design',
  'Legal',
  'Product',
];

export const getDayTypeDisplay = (record) => {
  if (!record) return 'Unknown';
  const status = record.status || record.dayType || '';
  switch (status.toLowerCase()) {
    case 'present':
      return 'Present';
    case 'absent':
      return 'Absent';
    case 'half-day':
    case 'half day':
      return 'Half Day';
    case 'leave':
      return 'On Leave';
    case 'holiday':
      return 'Holiday';
    case 'weekend':
      return 'Weekend';
    default:
      return status || 'Regular';
  }
};

export const getWorkingHoursDisplay = (record) => {
  if (!record) return '0h 0m';
  if (typeof record.workingHours === 'string' && record.workingHours.trim()) {
    return record.workingHours;
  }
  const hours = Number(record.hours ?? record.totalHours ?? 0);
  if (Number.isNaN(hours) || hours <= 0) return '0h 0m';
  const wholeHours = Math.floor(hours);
  const minutes = Math.round((hours - wholeHours) * 60);
  return `${wholeHours}h ${minutes}m`;
};

export const dummyDashboardStats = {
  totalEmployees: 128,
  presentToday: 114,
  onLeave: 8,
  pendingRequests: 6,
  monthlyPayroll: '$482,500',
};

export const dummyEmployees = [
  {
    id: 'EMP-1001',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@quickems.com',
    department: 'Engineering',
    role: 'Senior Software Engineer',
    status: 'Active',
    joinDate: '2023-03-15',
    salary: 95000,
  },
  {
    id: 'EMP-1002',
    name: 'Priya Patel',
    email: 'priya.patel@quickems.com',
    department: 'Human Resources',
    role: 'HR Manager',
    status: 'Active',
    joinDate: '2022-07-01',
    salary: 78000,
  },
  {
    id: 'EMP-1003',
    name: 'Rohan Verma',
    email: 'rohan.verma@quickems.com',
    department: 'Finance',
    role: 'Financial Analyst',
    status: 'Active',
    joinDate: '2024-01-10',
    salary: 72000,
  },
  {
    id: 'EMP-1004',
    name: 'Ananya Iyer',
    email: 'ananya.iyer@quickems.com',
    department: 'Design',
    role: 'Product Designer',
    status: 'On Leave',
    joinDate: '2023-09-20',
    salary: 82000,
  },
];

export const dummyAttendance = [
  {
    id: 'ATT-01',
    employeeId: 'EMP-1001',
    employeeName: 'Aarav Sharma',
    date: '2026-11-27',
    checkIn: '09:02 AM',
    checkOut: '06:10 PM',
    status: 'Present',
    hours: 9.13,
  },
  {
    id: 'ATT-02',
    employeeId: 'EMP-1002',
    employeeName: 'Priya Patel',
    date: '2026-11-27',
    checkIn: '09:15 AM',
    checkOut: '05:45 PM',
    status: 'Present',
    hours: 8.5,
  },
  {
    id: 'ATT-03',
    employeeId: 'EMP-1003',
    employeeName: 'Rohan Verma',
    date: '2026-11-27',
    checkIn: '09:30 AM',
    checkOut: '01:30 PM',
    status: 'Half-Day',
    hours: 4.0,
  },
  {
    id: 'ATT-04',
    employeeId: 'EMP-1004',
    employeeName: 'Ananya Iyer',
    date: '2026-11-27',
    checkIn: '-',
    checkOut: '-',
    status: 'Leave',
    hours: 0,
  },
];

export const dummyLeaves = [
  {
    id: 'LV-201',
    employeeId: 'EMP-1004',
    employeeName: 'Ananya Iyer',
    type: 'Sick Leave',
    startDate: '2026-11-27',
    endDate: '2026-11-28',
    days: 2,
    reason: 'Seasonal flu recovery',
    status: 'Approved',
  },
  {
    id: 'LV-202',
    employeeId: 'EMP-1001',
    employeeName: 'Aarav Sharma',
    type: 'Casual Leave',
    startDate: '2026-12-04',
    endDate: '2026-12-05',
    days: 2,
    reason: 'Family function',
    status: 'Pending',
  },
  {
    id: 'LV-203',
    employeeId: 'EMP-1003',
    employeeName: 'Rohan Verma',
    type: 'Annual Leave',
    startDate: '2026-12-15',
    endDate: '2026-12-19',
    days: 5,
    reason: 'Year-end vacation',
    status: 'Pending',
  },
];

export const dummyPayslips = [
  {
    id: 'PAY-2026-11-1001',
    employeeId: 'EMP-1001',
    employeeName: 'Aarav Sharma',
    department: 'Engineering',
    month: 'November 2026',
    basicSalary: 6500,
    allowances: 1416.67,
    deductions: 650,
    netPay: 7266.67,
    status: 'Paid',
  },
  {
    id: 'PAY-2026-11-1002',
    employeeId: 'EMP-1002',
    employeeName: 'Priya Patel',
    department: 'Human Resources',
    month: 'November 2026',
    basicSalary: 5200,
    allowances: 1300,
    deductions: 520,
    netPay: 5980,
    status: 'Paid',
  },
];

export const dummyProfile = {
  id: 'EMP-1001',
  name: 'Aarav Sharma',
  email: 'aarav.sharma@quickems.com',
  phone: '+91 98765 43210',
  department: 'Engineering',
  role: 'Senior Software Engineer',
  location: 'Bengaluru, India',
  joinDate: '2023-03-15',
};

