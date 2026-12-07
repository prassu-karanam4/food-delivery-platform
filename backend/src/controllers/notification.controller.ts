import Notification from "@/models/Notification";
import { catchAsync } from "@/utils/catchAsync";
import { sendSuccess } from "@/utils/ApiResponse";
import { ApiError } from "@/utils/ApiError";

export const listMyNotifications = catchAsync(async (req, res) => {
  const notifications = await Notification.find({ recipientId: req.auth!.sub })
    .sort({ createdAt: -1 })
    .limit(50);
  sendSuccess(res, 200, notifications);
});

export const markAsRead = catchAsync(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipientId: req.auth!.sub },
    { $set: { isRead: true } },
    { new: true }
  );
  if (!notification) throw ApiError.notFound("Notification not found");
  sendSuccess(res, 200, notification);
});

export const markAllAsRead = catchAsync(async (req, res) => {
  await Notification.updateMany({ recipientId: req.auth!.sub, isRead: false }, { $set: { isRead: true } });
  sendSuccess(res, 200, { message: "All notifications marked as read" });
});
