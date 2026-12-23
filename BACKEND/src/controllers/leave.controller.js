import leaveModel from "../models/leave.model.js";
import userModel from "../models/user.model.js";
import { audit } from "../utils/audit.js";
import { parsePagination, buildPagination } from "../utils/pagination.js";
import {
  daysBetweenInclusive,
  overlapDays,
  yearsTouched,
} from "../utils/leaveDays.js";
import { DEFAULT_LEAVE_QUOTA, usedDaysInYear } from "../utils/leaveBalance.js";
import { notify, notifyAdmins } from "../utils/notify.js";

// a real date written as YYYY-MM-DD
const isDate = (value) =>
  typeof value === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !isNaN(new Date(value));
export const createLeave = async (req, res) => {
  try {
    const { fromDate, toDate, reason } = req.body;

    let approverRole;
    let managerId;

    if (!fromDate || !toDate) {
      return res
        .status(400)
        .json({ message: "Please provide fromDate and toDate" });
    }
    if (!isDate(fromDate) || !isDate(toDate)) {
      return res.status(400).json({ message: "Invalid date" });
    }
    if (toDate < fromDate) {
      return res
        .status(400)
        .json({ message: "End date cannot be before start date" });
    }

    const today = new Date().toISOString().slice(0, 10);
    if (today > fromDate) {
      return res
        .status(400)
        .json({ message: "Start date cannot be in the past" });
    }
    if (daysBetweenInclusive(fromDate, toDate) > 366) {
      return res
        .status(400)
        .json({ message: "A leave can't be longer than a year" });
    }

    if (req.user.role === "employee") {
      if (!req.user.manager) {
        return res
          .status(400)
          .json({ message: "You have no assigned manager yet" });
      }
      approverRole = "manager";
      managerId = req.user.manager;
    }
    if (req.user.role === "manager") {
      approverRole = "admin";
    }

    const overlap = await leaveModel.findOne({
      requester: req.user._id,
      status: { $in: ["pending", "approved"] },
      fromDate: { $lte: toDate },
      toDate: { $gte: fromDate },
    });
    if (overlap) {
      return res
        .status(400)
        .json({ message: "You already have a leave request in this period" });
    }

    // the balance check: approved AND pending days count, so requests can't be queued past the quota
    const quota = req.user.leaveQuota ?? DEFAULT_LEAVE_QUOTA;
    for (const year of yearsTouched(fromDate, toDate)) {
      const needed = overlapDays(fromDate, toDate, year);
      const used = await usedDaysInYear(req.user._id, year, [
        "approved",
        "pending",
      ]);

      if (used + needed > quota) {
        const left = Math.max(0, quota - used);
        return res.status(400).json({
          message: `Not enough leave balance for ${year}. You have ${left} day${
            left === 1 ? "" : "s"
          } left, and this request needs ${needed}.`,
        });
      }
    }

    const leave = await leaveModel.create({
      requester: req.user._id,
      fromDate,
      toDate,
      reason,
      approverRole,
      manager: managerId,
    });
    const days = daysBetweenInclusive(fromDate, toDate);
    const request = {
      type: "leave_requested",
      title: "New leave request",
      message: `${req.user.name} requested ${days} day${days === 1 ? "" : "s"} of leave (${fromDate} to ${toDate}).`,
    };

    if (approverRole === "manager") {
      await notify(managerId, { ...request, link: "/manager/leaves" });
    } else {
      await notifyAdmins({ ...request, link: "/admin/leaves" });
    }

    return res.status(201).json({
      message: "leave request created",
      success: true,
      leave,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const leaveDecision = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid decision" });
    }

    const leave = await leaveModel.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({ message: "Leave request not found" });
    }

    if (leave.status !== "pending") {
      return res.status(400).json({ message: "Already decided" });
    }

    if (leave.approverRole === "manager") {
      if (!leave.manager || leave.manager.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: "You are not allowed to decide" });
      }
    } else if (req.user.role !== "admin") {
      return res.status(403).json({ message: "You are not allowed to decide" });
    }

    const requester = await userModel.findById(leave.requester).select("name leaveQuota");
    const days = daysBetweenInclusive(leave.fromDate, leave.toDate);

    // approving uses up days, so check the balance again. It may have changed since the request was made
    if (status === "approved") {
      const quota = requester?.leaveQuota ?? DEFAULT_LEAVE_QUOTA;

      for (const year of yearsTouched(leave.fromDate, leave.toDate)) {
        const needed = overlapDays(leave.fromDate, leave.toDate, year);
        const used = await usedDaysInYear(leave.requester, year, ["approved"]);

        if (used + needed > quota) {
          return res.status(400).json({
            message: `Approving this would take ${
              requester?.name ?? "this person"
            } over their ${year} quota (${used} of ${quota} days already approved, this request needs ${needed}). Reject it, or raise their quota first.`,
          });
        }
      }
    }

    leave.status = status;
    leave.decidedBy = req.user._id;
    leave.decidedAt = new Date();
    await leave.save();

    await notify(leave.requester, {
      type: "leave_decided",
      title: `Leave ${status}`,
      message: `Your leave for ${leave.fromDate} to ${leave.toDate} was ${status} by ${req.user.name}.`,
      link: leave.approverRole === "manager" ? "/employee/leaves" : "/manager/my-leaves",
    });

    await audit(req, {
      action: `leave.${status}`,
      target: requester ?? { _id: leave.requester },
      summary: `${req.user.name} ${status} ${requester?.name ?? "a user"}'s leave (${leave.fromDate} to ${leave.toDate})`,
      after: { status, fromDate: leave.fromDate, toDate: leave.toDate, days },
    });

    return res.status(200).json({
      message: `Leave ${status}`,
      success: true,
      leave,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getPendingLeaves = async (req, res) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);

    const filter = { status: "pending" };

    if (req.user.role === "manager") {
      filter.approverRole = "manager";
      filter.manager = req.user._id; // only THEIR team's requests
    } else {
      filter.approverRole = "admin";
    }

    const [leaves, total] = await Promise.all([
      leaveModel
        .find(filter)
        .populate("requester", "name email leaveQuota")
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit),
      leaveModel.countDocuments(filter),
    ]);

    // attach each requester's approved days in the year the leave starts (10 rows means 10 small queries)
    const rows = await Promise.all(
      leaves.map(async (leave) => {
        const row = leave.toObject();
        if (!leave.requester) return row;

        const year = Number(leave.fromDate.slice(0, 4));
        const quota = leave.requester.leaveQuota ?? DEFAULT_LEAVE_QUOTA;
        const used = await usedDaysInYear(leave.requester._id, year, [
          "approved",
        ]);

        row.balance = {
          year,
          quota,
          used,
          remaining: Math.max(0, quota - used),
        };
        return row;
      }),
    );

    return res.status(200).json({
      message: "leaves fetched successfully",
      success: true,
      leaves: rows,
      pagination: buildPagination(total, page, limit),
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Server error" });
  }
};
export const getMyLeaves = async (req, res) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const { status } = req.query;

    const filter = { requester: req.user._id };

    if (status !== undefined && status !== "") {
      if (!["pending", "approved", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Invalid status filter" });
      }
      filter.status = status;
    }

    const [leaves, total] = await Promise.all([
      leaveModel
        .find(filter)
        .populate("decidedBy", "name email")
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit),
      leaveModel.countDocuments(filter),
    ]);

    return res.status(200).json({
      message: "leaves fetched successfully",
      success: true,
      leaves,
      pagination: buildPagination(total, page, limit),
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getLeavesTaken = async (req, res) => {
  try {
    const year = String(req.query.year || new Date().getFullYear());

    if (!/^\d{4}$/.test(String(year).trim())) {
      return res.status(400).json({
        message: "Not a valid year",
      });
    }

    const leaves = await leaveModel.find({
      requester: req.user.id,
      status: "approved",
      fromDate: { $regex: "^" + year },
    });

    const totalDays = leaves.reduce((sum, l) => {
      const days = (new Date(l.toDate) - new Date(l.fromDate)) / 86400000 + 1;
      return sum + days;
    }, 0);

    return res.status(200).json({
      message: "Leaves taken fetched successfully",
      success: true,
      year,
      totalDays,
      requests: leaves.length,
    });
  } catch (error) {
    console.log(error);
    return res.status(400).json({ message: " Server error" });
  }
};

export const getLeaveBalance = async (req, res) => {
  try {
    const year = req.query.year
      ? String(req.query.year)
      : String(new Date().getFullYear());
    if (!/^\d{4}$/.test(year)) {
      return res.status(400).json({ message: "Year must be YYYY" });
    }

    const quota = req.user.leaveQuota ?? DEFAULT_LEAVE_QUOTA;

    const [approved, pending] = await Promise.all([
      usedDaysInYear(req.user._id, Number(year), ["approved"]),
      usedDaysInYear(req.user._id, Number(year), ["pending"]),
    ]);

    return res.status(200).json({
      message: "Balance fetched successfully",
      success: true,
      balance: {
        year: Number(year),
        quota,
        approved,
        pending,
        available: Math.max(0, quota - approved - pending),
      },
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Server error" });
  }
};
