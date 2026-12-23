import userModel from "../models/user.model.js";
import leaveModel from "../models/leave.model.js";
import mongoose from "mongoose";
import { audit } from "../utils/audit.js";
import {
  parsePagination,
  buildPagination,
  escapeRegex,
  cleanSearch,
} from "../utils/pagination.js";

import { notify } from "../utils/notify.js";

export const getAllUsers = async (req, res) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const search = cleanSearch(req.query.search);
    const { role } = req.query;

    // start with "match everything", then narrow it down
    const filter = {};

    if (role !== undefined && role !== "") {
      if (!["admin", "manager", "employee"].includes(role)) {
        return res.status(400).json({ message: "Invalid role filter" });
      }
      filter.role = role;
    }

    if (search) {
      // "i" means ignore capitals, and the text is escaped first
      const pattern = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ name: pattern }, { email: pattern }];
    }

    // fetch one page of rows, and count every match, at the same time
    const [users, total] = await Promise.all([
      userModel
        .find(filter)
        .select("-password")
        .populate("manager", "name email")
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit),
      userModel.countDocuments(filter),
    ]);

    res.json({
      message: "Users fetched successfully",
      success: true,
      users,
      pagination: buildPagination(total, page, limit),
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getManagers = async (req, res) => {
  try {
    const managers = await userModel
      .find({ role: "manager" })
      .select("name email")
      .sort({ name: 1 });

    res.json({
      message: "Managers fetched successfully",
      success: true,
      managers,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;

    if (!["admin", "manager", "employee"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid employee id" });
    }

    if (req.params.id === req.user.id.toString()) {
      return res
        .status(400)
        .json({ message: "You cannot change role of yourself" });
    }

    const user = await userModel.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const previousRole = user.role;

    if (user.role === "manager" && role !== "manager") {
      await userModel.updateMany(
        { manager: user._id },
        { $unset: { manager: 1 } },
      );
    }

    user.role = role;
    if (role !== "employee") user.manager = undefined;

    await user.save();
    await audit(req, {
      action: "user.role_changed",
      target: user,
      summary: `${req.user.name} changed ${user.name}'s role from ${previousRole} to ${role}`,
      before: { role: previousRole },
      after: { role },
    });
    await notify(user._id, {
      type: "role",
      title: "Your role changed",
      message: `${req.user.name} changed your role to ${role}. Refresh the page to see your new menu.`,
    });
    return res.status(200).json({
      message: `${user.name} is now a ${role}`,
      user: { id: user._id, name: user.name, role: user.role },
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const assignManager = async (req, res) => {
  try {
    const { managerId } = req.body;
    if (!mongoose.isValidObjectId(managerId)) {
      return res.status(400).json({ message: "Invalid employee id" });
    }

    const employee = await userModel.findById(req.params.id);
    if (!employee || employee.role !== "employee") {
      return res
        .status(400)
        .json({ message: "only employee can be assigned to some manager" });
    }

    const manager = await userModel.findById(managerId);
    if (!manager || manager.role !== "manager") {
      return res.status(400).json({ message: "User is not a manager" });
    }

    employee.manager = manager._id;
    const previousManager = employee.manager
      ? await userModel.findById(employee.manager).select("name")
      : null;
    await employee.save();
    await audit(req, {
      action: "user.manager_assigned",
      target: employee,
      summary: previousManager
        ? `${req.user.name} moved ${employee.name} from ${previousManager.name} to ${manager.name}`
        : `${req.user.name} assigned ${employee.name} to ${manager.name}`,
      before: { manager: previousManager?.name ?? null },
      after: { manager: manager.name },
    });
    await leaveModel.updateMany(
      { requester: employee._id, status: "pending", approverRole: "manager" },
      { manager: manager._id },
    );
    await notify(employee._id, {
      type: "team",
      title: "You have a new manager",
      message: `You now report to ${manager.name}.`,
    });
    await notify(manager._id, {
      type: "team",
      title: "New team member",
      message: `${employee.name} joined your team.`,
      link: "/manager/team",
    });

    return res
      .status(200)
      .json({ message: `${employee.name} will now report to ${manager.name}` });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const setBaseSalary = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid id" });
    }
    const { baseSalary } = req.body;
    if (!Number.isFinite(baseSalary) || baseSalary < 0) {
      return res
        .status(400)
        .json({ message: "Salary must be a number, 0 or more" });
    }

    const user = await userModel.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (user.role === "admin") {
      return res.status(400).json({
        message: "Admin does not have a salary",
      });
    }

    const previousSalary = user.baseSalary;
    user.baseSalary = baseSalary;
    await user.save();
    await audit(req, {
      action: "user.salary_set",
      target: user,
      summary: `${req.user.name} set ${user.name}'s salary to ₹${baseSalary.toLocaleString("en-IN")}`,
      before: { baseSalary: previousSalary },
      after: { baseSalary },
    });
    return res.status(200).json({
      message: "user baseSalary is updated successfully",
      success: true,
      user: {
        id: user._id,
        name: user.name,
        baseSalary: user.baseSalary,
      },
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const removeManager = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    const employee = await userModel.findById(req.params.id);
    if (!employee || employee.role !== "employee") {
      return res.status(404).json({ message: "Employee not found" });
    }

    if (!employee.manager) {
      return res.status(400).json({ message: "Employee has no manager" });
    }

    employee.manager = undefined;
    await employee.save();

    return res.status(200).json({
      message: `${employee.name} no longer has a manager`,
      success: true,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const setLeaveQuota = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    const { leaveQuota } = req.body;
    if (!Number.isInteger(leaveQuota) || leaveQuota < 0 || leaveQuota > 365) {
      return res
        .status(400)
        .json({ message: "Leave quota must be a whole number from 0 to 365" });
    }

    const user = await userModel.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    if (user.role === "admin") {
      return res.status(400).json({ message: "Admins don't request leave" });
    }

    user.leaveQuota = leaveQuota;
    const previousQuota = user.leaveQuota ?? 12;
    await user.save();
    await audit(req, {
      action: "user.leave_quota_set",
      target: user,
      summary: `${req.user.name} set ${user.name}'s leave quota to ${leaveQuota} days a year`,
      before: { leaveQuota: previousQuota },
      after: { leaveQuota },
    });

    return res.status(200).json({
      message: `${user.name} now has ${leaveQuota} leave days a year`,
      success: true,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Server error" });
  }
};
