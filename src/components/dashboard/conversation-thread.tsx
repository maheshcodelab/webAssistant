"use client";

import { Archive, CheckCheck, MoreHorizontal, Phone, Send, UserPlus } from "lucide-react";
import { conversations, messages } from "@/data/mock-inbox";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/dashboard/empty-state";
import { cn } from "@/lib/utils";

type ConversationThreadProps = {
  conversationId?: string;
};

export function ConversationThread({ conversationId }: ConversationThreadProps) {
  const conversation = conversations.find((item) => item.id === conversationId);
  const threadMessages = messages.filter((message) => message.conversationId === conversationId);

  if (!conversation) {
    return (
      <section className="hidden min-h-0 flex-1 bg-background lg:block">
        <EmptyState
          title="Select a conversation"
          description="Choose a customer from the sidebar to review history, reply by webchat or SMS, and update ownership."
        />
      </section>
    );
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col bg-background">
      <header className="flex items-center justify-between border-b bg-card px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar>
            <AvatarFallback>{conversation.customer.initials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-sm font-semibold">{conversation.customer.name}</h2>
              {conversation.customer.online ? <Badge variant="secondary">Online</Badge> : null}
            </div>
            <p className="truncate text-xs text-muted-foreground">
              {conversation.customer.phone} · {conversation.customer.location}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button size="icon" variant="ghost" aria-label="Call customer">
            <Phone className="h-4 w-4" />
          </Button>
          <Button size="icon" variant="ghost" aria-label="Assign conversation">
            <UserPlus className="h-4 w-4" />
          </Button>
          <Button size="icon" variant="ghost" aria-label="Archive conversation">
            <Archive className="h-4 w-4" />
          </Button>
          <Button size="icon" variant="ghost" aria-label="More actions">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </header>

      <div className="scrollbar-thin min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-5">
        {threadMessages.map((message) => (
          <div
            key={message.id}
            className={cn(
              "flex",
              message.sender === "agent" && "justify-end",
              message.sender === "system" && "justify-center"
            )}
          >
            {message.sender === "system" ? (
              <div className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">{message.body}</div>
            ) : (
              <div
                className={cn(
                  "max-w-[82%] rounded-md px-4 py-3 text-sm shadow-sm sm:max-w-[68%]",
                  message.sender === "agent"
                    ? "bg-primary text-primary-foreground"
                    : "border bg-card text-card-foreground"
                )}
              >
                <p>{message.body}</p>
                <div
                  className={cn(
                    "mt-2 flex items-center justify-end gap-1 text-[11px]",
                    message.sender === "agent" ? "text-primary-foreground/75" : "text-muted-foreground"
                  )}
                >
                  {message.createdAt}
                  {message.status ? <CheckCheck className="h-3 w-3" /> : null}
                </div>
              </div>
            )}
          </div>
        ))}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Maya is typing
        </div>
      </div>

      <footer className="border-t bg-card p-4">
        <div className="flex items-center gap-2">
          <Input placeholder="Reply to customer..." />
          <Button size="icon" aria-label="Send message">
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
          <span>Sending as Ava · Webchat with SMS fallback</span>
          <span>{conversation.assignedTo}</span>
        </div>
      </footer>
    </section>
  );
}
