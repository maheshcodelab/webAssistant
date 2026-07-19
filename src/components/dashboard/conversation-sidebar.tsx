"use client";

import { Search } from "lucide-react";
import { conversations } from "@/data/mock-inbox";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type ConversationSidebarProps = {
  selectedId: string;
  onSelect: (id: string) => void;
};

export function ConversationSidebar({ selectedId, onSelect }: ConversationSidebarProps) {
  return (
    <aside className="flex min-h-0 flex-col border-r bg-card lg:w-[360px]">
      <div className="border-b p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search conversations" />
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {["Open", "Assigned", "Unread", "SMS"].map((filter) => (
            <Button key={filter} size="sm" variant={filter === "Open" ? "secondary" : "outline"}>
              {filter}
            </Button>
          ))}
        </div>
      </div>

      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">
        {conversations.map((conversation) => (
          <button
            key={conversation.id}
            className={cn(
              "flex w-full gap-3 border-b px-4 py-4 text-left transition-colors hover:bg-muted/70",
              selectedId === conversation.id && "bg-secondary/70"
            )}
            onClick={() => onSelect(conversation.id)}
          >
            <div className="relative">
              <Avatar>
                <AvatarFallback>{conversation.customer.initials}</AvatarFallback>
              </Avatar>
              <span
                className={cn(
                  "absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-card",
                  conversation.customer.online ? "bg-emerald-500" : "bg-muted-foreground"
                )}
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-semibold">{conversation.customer.name}</p>
                <span className="text-xs text-muted-foreground">{conversation.lastMessageAt}</span>
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{conversation.preview}</p>
              <div className="mt-3 flex items-center gap-2">
                <Badge variant={conversation.channel === "sms" ? "warning" : "secondary"}>
                  {conversation.channel.toUpperCase()}
                </Badge>
                {conversation.tags.slice(0, 1).map((tag) => (
                  <Badge key={tag} variant="muted">
                    {tag}
                  </Badge>
                ))}
                {conversation.unreadCount > 0 ? (
                  <Badge className="ml-auto">{conversation.unreadCount}</Badge>
                ) : null}
              </div>
            </div>
          </button>
        ))}
      </div>
    </aside>
  );
}
