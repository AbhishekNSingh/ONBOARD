import leaveModel from "../models/leave.model.js";
import { overlapDays } from "./leaveDays.js";

export const DEFAULT_LEAVE_QUOTA = 12;

// days this person has used in one year, counting only leaves with the given statuses
export const usedDaysInYear = async (userId, year, statuses) => {
  const leaves = await leaveModel
    .find({
      requester: userId,
      status: { $in: statuses },
      // any leave that touches this year (date strings compare correctly)
      fromDate: { $lte: `${year}-12-31` },
      toDate: { $gte: `${year}-01-01` },
    })
    .select("fromDate toDate");

  return leaves.reduce((sum, leave) => sum + overlapDays(leave.fromDate, leave.toDate, year), 0);
};