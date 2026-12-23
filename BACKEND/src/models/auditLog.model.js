import mongoose from "mongoose";
import { AUDIT_ACTIONS } from "../utils/auditActions.js";

const auditLogSchema = new mongoose.Schema(
  {
    // who did it. The id links to the user, and the name and role are a snapshot
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true, immutable: true },
    actorName: { type: String, required: true, immutable: true },
    actorRole: { type: String, required: true, immutable: true },

    action: { type: String, enum: AUDIT_ACTIONS, required: true, immutable: true },

    // who it was done to
    targetUser: { type: mongoose.Schema.Types.ObjectId, ref: "user", immutable: true },
    targetName: { type: String, immutable: true },

    // a sentence a human can read at a glance
    summary: { type: String, required: true, maxlength: 300, immutable: true },

    // the values before and after, like { role: "employee" } and { role: "manager" }
    before: { type: mongoose.Schema.Types.Mixed, immutable: true },
    after: { type: mongoose.Schema.Types.Mixed, immutable: true },
  },
  // only createdAt. There is no "updatedAt", because a row never changes
  { timestamps: { createdAt: true, updatedAt: false } }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });
auditLogSchema.index({ targetUser: 1, createdAt: -1 });

const auditLogModel = mongoose.model("auditlog", auditLogSchema);
export default auditLogModel;