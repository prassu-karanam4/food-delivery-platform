export type NotificationRecipientRole = "customer" | "restaurant" | "delivery" | "admin";

export interface AppNotification {
  id: string;
  recipientKey: string;
  recipientRole: NotificationRecipientRole;
  title: string;
  body: string;
  relatedOrderId?: string;
  isRead: boolean;
  createdAt: string;
}
