import notificationModel from "../models/notification.model.js";
import userModel from "../models/user.model.js";

// 10000 → "₹10,000"
export const rupees = (amount) => `₹${Number(amount).toLocaleString("en-IN")}`;

// recipients can be one id or a list of ids
export const notify = async (recipients, { type, title, message, link }) => {
  try {
    const ids = [
      ...new Set(
        (Array.isArray(recipients) ? recipients : [recipients]).filter(Boolean).map(String)
      ),
    ];
    if (ids.length === 0) return;

    await notificationModel.insertMany(
      ids.map((id) => ({
        recipient: id,
        type,
        title: String(title).slice(0, 100),
        message: String(message).slice(0, 300),
        link,
      }))
    );
  } catch (err) {
    // a failed notification must never break the action that caused it
    console.log("Notification failed:", err.message);
  }
};

export const notifyAdmins = async (payload) => {
  try {
    const admins = await userModel.find({ role: "admin" }).select("_id");
    await notify(
      admins.map((admin) => admin._id),
      payload
    );
  } catch (err) {
    console.log("Notification failed:", err.message);
  }
};