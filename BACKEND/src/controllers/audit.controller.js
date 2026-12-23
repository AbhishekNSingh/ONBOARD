import auditLogModel from "../models/auditLog.model.js";
import { AUDIT_ACTIONS } from "../utils/auditActions.js";
import {
  parsePagination,
  buildPagination,
  escapeRegex,
  cleanSearch,
} from "../utils/pagination.js";

const isDay = (value) =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(new Date(value));

export const getAuditLogs = async (req, res) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const search = cleanSearch(req.query.search);
    const { action, from, to } = req.query;

    const filter = {};

    if (action !== undefined && action !== "") {
      if (!AUDIT_ACTIONS.includes(action)) {
        return res.status(400).json({ message: "Invalid action filter" });
      }
      filter.action = action;
    }

    if (search) {
      const pattern = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ summary: pattern }, { actorName: pattern }, { targetName: pattern }];
    }

    if ((from !== undefined && from !== "") || (to !== undefined && to !== "")) {
      if ((from && !isDay(from)) || (to && !isDay(to))) {
        return res.status(400).json({ message: "Dates must be YYYY-MM-DD" });
      }
      if (from && to && from > to) {
        return res.status(400).json({ message: "The start date can't be after the end date" });
      }

      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(`${from}T00:00:00.000Z`);
      if (to) filter.createdAt.$lte = new Date(`${to}T23:59:59.999Z`);
    }

    const [logs, total] = await Promise.all([
      auditLogModel.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit),
      auditLogModel.countDocuments(filter),
    ]);

    return res.status(200).json({
      message: "Audit log fetched successfully",
      success: true,
      logs,
      pagination: buildPagination(total, page, limit),
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Server error" });
  }
};