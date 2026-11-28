import emailjs from '@emailjs/browser';

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
const WELCOME_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_WELCOME_TEMPLATE_ID;
const NOTIFICATION_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_NOTIFICATION_TEMPLATE_ID;

const isConfigured = (templateId) => Boolean(SERVICE_ID && PUBLIC_KEY && templateId);

export const sendWelcomeEmail = async ({
  toEmail,
  employeeName,
  email,
  password,
  position,
  department,
}) => {
  if (!isConfigured(WELCOME_TEMPLATE_ID) || !toEmail) return;
  try {
    await emailjs.send(
      SERVICE_ID,
      WELCOME_TEMPLATE_ID,
      {
        to_email: toEmail,
        employee_name: employeeName,
        email,
        password,
        position,
        department,
        login_url: `${window.location.origin}/login/employee`,
      },
      PUBLIC_KEY
    );
  } catch (err) {
    console.error('EmailJS welcome email failed:', err);
  }
};

export const sendLeaveStatusEmail = async ({
  toEmail,
  employeeName,
  leaveType,
  startDate,
  endDate,
  status,
}) => {
  if (!isConfigured(NOTIFICATION_TEMPLATE_ID) || !toEmail) return;
  try {
    await emailjs.send(
      SERVICE_ID,
      NOTIFICATION_TEMPLATE_ID,
      {
        to_email: toEmail,
        subject: `Leave Request ${status} — EmploySync`,
        subtitle: 'Leave Application Update',
        employee_name: employeeName,
        message: 'Your leave application has been reviewed. Here are the updated details:',
        details: `Leave Type: ${leaveType}\nFrom: ${startDate}\nTo: ${endDate}\nStatus: ${status}`,
      },
      PUBLIC_KEY
    );
  } catch (err) {
    console.error('EmailJS leave email failed:', err);
  }
};

export const sendPayslipEmail = async ({
  toEmail,
  employeeName,
  month,
  year,
  netSalary,
}) => {
  if (!isConfigured(NOTIFICATION_TEMPLATE_ID) || !toEmail) return;
  try {
    await emailjs.send(
      SERVICE_ID,
      NOTIFICATION_TEMPLATE_ID,
      {
        to_email: toEmail,
        subject: `Payslip Available for ${month}/${year} — EmploySync`,
        subtitle: 'Monthly Payroll Notification',
        employee_name: employeeName,
        message: `Your payslip for ${month}/${year} has been generated and is now available in your portal.`,
        details: `Pay Period: ${month}/${year}\nNet Salary: $${Number(netSalary).toLocaleString()}`,
      },
      PUBLIC_KEY
    );
  } catch (err) {
    console.error('EmailJS payslip email failed:', err);
  }
};

