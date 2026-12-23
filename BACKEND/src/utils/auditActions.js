// every kind of event the audit log can record. The model, the helper and the filter all use this one list
export const AUDIT_ACTIONS = [
  "user.role_changed",
  "user.manager_assigned",
  "user.salary_set",
  "user.leave_quota_set",
  "leave.approved",
  "leave.rejected",
  "bonus.given",
  "advance.recorded",
  "payment.recorded",
  "payment.paid",
  "payment.verification_failed",
];