import type { Conversation, Message } from "@/types/inbox";

export const conversations: Conversation[] = [
  {
    id: "conv_1001",
    customer: {
      id: "cust_1",
      name: "Maya Patel",
      initials: "MP",
      phone: "+1 (415) 555-0182",
      location: "San Francisco, CA",
      online: true
    },
    status: "open",
    priority: "high",
    assignedTo: "Ava",
    channel: "webchat",
    preview: "Can I reschedule tomorrow's appointment for later in the afternoon?",
    lastMessageAt: "2m",
    unreadCount: 3,
    tags: ["Scheduling", "VIP"]
  },
  {
    id: "conv_1002",
    customer: {
      id: "cust_2",
      name: "Jordan Lee",
      initials: "JL",
      phone: "+1 (206) 555-0139",
      location: "Seattle, WA",
      online: false
    },
    status: "pending",
    priority: "normal",
    assignedTo: "Noah",
    channel: "sms",
    preview: "Thanks, please text me the estimate when it is ready.",
    lastMessageAt: "18m",
    unreadCount: 0,
    tags: ["Estimate"]
  },
  {
    id: "conv_1003",
    customer: {
      id: "cust_3",
      name: "Elena Garcia",
      initials: "EG",
      phone: "+1 (512) 555-0104",
      location: "Austin, TX",
      online: true
    },
    status: "open",
    priority: "normal",
    assignedTo: "Ava",
    channel: "webchat",
    preview: "Is there a technician available this weekend?",
    lastMessageAt: "41m",
    unreadCount: 1,
    tags: ["Availability"]
  },
  {
    id: "conv_1004",
    customer: {
      id: "cust_4",
      name: "Sam Rivera",
      initials: "SR",
      phone: "+1 (303) 555-0128",
      location: "Denver, CO",
      online: false
    },
    status: "closed",
    priority: "normal",
    assignedTo: "Mina",
    channel: "sms",
    preview: "Perfect. Appreciate the quick response.",
    lastMessageAt: "1h",
    unreadCount: 0,
    tags: ["Resolved"]
  }
];

export const messages: Message[] = [
  {
    id: "msg_1",
    conversationId: "conv_1001",
    sender: "customer",
    author: "Maya Patel",
    body: "Hi, I booked an appointment for tomorrow morning but something came up.",
    createdAt: "10:18 AM",
    status: "read"
  },
  {
    id: "msg_2",
    conversationId: "conv_1001",
    sender: "agent",
    author: "Ava",
    body: "No problem. I can help move it. What time window works better?",
    createdAt: "10:19 AM",
    status: "read"
  },
  {
    id: "msg_3",
    conversationId: "conv_1001",
    sender: "customer",
    author: "Maya Patel",
    body: "Anytime after 3 PM would be ideal. I can also do Friday morning if tomorrow is full.",
    createdAt: "10:21 AM",
    status: "delivered"
  },
  {
    id: "msg_4",
    conversationId: "conv_1001",
    sender: "system",
    author: "System",
    body: "Maya provided consent to continue by SMS.",
    createdAt: "10:22 AM"
  },
  {
    id: "msg_5",
    conversationId: "conv_1002",
    sender: "customer",
    author: "Jordan Lee",
    body: "Thanks, please text me the estimate when it is ready.",
    createdAt: "9:58 AM",
    status: "delivered"
  },
  {
    id: "msg_6",
    conversationId: "conv_1003",
    sender: "customer",
    author: "Elena Garcia",
    body: "Is there a technician available this weekend?",
    createdAt: "9:35 AM",
    status: "sent"
  }
];
