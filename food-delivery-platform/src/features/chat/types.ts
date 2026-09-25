export type ChatSenderRole = "customer" | "delivery";

export interface ChatMessage {
  id: string;
  orderId: string;
  senderId: string;
  senderRole: ChatSenderRole;
  text: string;
  sentAt: string;
}
