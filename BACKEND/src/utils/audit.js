import auditLogModel from "../models/auditLog.model.js";

// writes one row to the diary. `target` is a user (or { _id, name }) the action was done to
export const audit = async (req, { action, target, summary, before, after }) => {
  try {
    await auditLogModel.create({
      actor: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      action,
      targetUser: target?._id,
      targetName: target?.name,
      summary: String(summary).slice(0, 300),
      before,
      after,
    });
  } catch (err) {
    // like notify: a failed log line must not undo or block the action that caused it
    console.log("Audit log failed:", err.message);
  }
};