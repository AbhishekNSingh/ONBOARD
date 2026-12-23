// how each action is shown: a readable name, and a badge colour
// keep this list in step with BACKEND/src/utils/auditActions.js
export const auditLabels = {
  "user.role_changed": { label: "Role changed", tone: "info" },
  "user.manager_assigned": { label: "Manager assigned", tone: "info" },
  "user.salary_set": { label: "Salary set", tone: "warning" },
  "user.leave_quota_set": { label: "Leave quota set", tone: "info" },
  "leave.approved": { label: "Leave approved", tone: "success" },
  "leave.rejected": { label: "Leave rejected", tone: "danger" },
  "bonus.given": { label: "Bonus given", tone: "success" },
  "advance.recorded": { label: "Advance recorded", tone: "warning" },
  "payment.recorded": { label: "Payment recorded", tone: "success" },
  "payment.paid": { label: "Payment paid", tone: "success" },
  "payment.verification_failed": { label: "Payment failed", tone: "danger" },
};