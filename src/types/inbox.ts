export type ConversationStatus = "open" | "pending" | "closed";

export type ConversationPriority = "normal" | "high";

export type Channel = "webchat" | "sms";

export type Customer = {
  id: string;
  name: string;
  initials: string;
  phone: string;
  location: string;
  online: boolean;
};

export type Conversation = {
  id: string;
  customer: Customer;
  status: ConversationStatus;
  priority: ConversationPriority;
  assignedTo: string;
  channel: Channel;
  preview: string;
  lastMessageAt: string;
  unreadCount: number;
  tags: string[];
};

export type Message = {
  id: string;
  conversationId: string;
  sender: "customer" | "agent" | "system";
  author: string;
  body: string;
  createdAt: string;
  status?: "sent" | "delivered" | "read";
};
