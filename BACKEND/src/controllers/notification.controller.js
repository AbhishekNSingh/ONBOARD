import mongoose from "mongoose";
import notificationModel from "../models/notification.model.js";
import { parsePagination, buildPagination } from "../utils/pagination.js";

const countUnread = (userId) =>
  notificationModel.countDocuments({ recipient: userId, read: false });

export const getNotifications = async (req, res) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);

    // always only the logged-in person's own notifications
    const filter = { recipient: req.user._id };
    if (req.query.unread === "true") filter.read = false;

    const [notifications, total, unreadCount] = await Promise.all([
      notificationModel
        .find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit),
      notificationModel.countDocuments(filter),
      countUnread(req.user._id),
    ]);

    return res.status(200).json({
      message: "Notifications fetched successfully",
      success: true,
      notifications,
      unreadCount,
      pagination: buildPagination(total, page, limit),
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getUnreadCount = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      unreadCount: await countUnread(req.user._id),
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const markNotificationRead = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    // the recipient is part of the filter, so nobody can mark someone else's notification
    const result = await notificationModel.updateOne(
      { _id: req.params.id, recipient: req.user._id },
      { read: true }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: "Notification not found" });
    }

    return res.status(200).json({
      message: "Marked as read",
      success: true,
      unreadCount: await countUnread(req.user._id),
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const markAllNotificationsRead = async (req, res) => {
  try {
    await notificationModel.updateMany(
      { recipient: req.user._id, read: false },
      { read: true }
    );

    return res.status(200).json({
      message: "All marked as read",
      success: true,
      unreadCount: 0,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Server error" });
  }
};