import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    type: {
      type: String,
      enum: [
        "leave_requested",
        "leave_decided",
        "payment",
        "bonus",
        "advance",
        "rating",
        "team",
        "role",
      ],
      required: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    message: { type: String, required: true, trim: true, maxlength: 300 },
    link: { type: String, trim: true }, // a page inside the app, like "/manager/leaves"
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// fast "my notifications, newest first" and "how many unread" lookups
notificationSchema.index({ recipient: 1, read: 1, createdAt: -1 });

// MongoDB deletes each notification by itself 90 days after it was created
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 90 });

const notificationModel = mongoose.model("notification", notificationSchema);
export default notificationModel;