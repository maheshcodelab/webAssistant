"use client";

import { useState } from "react";
import { ConversationSidebar } from "@/components/dashboard/conversation-sidebar";
import { ConversationThread } from "@/components/dashboard/conversation-thread";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { conversations } from "@/data/mock-inbox";

export default function InboxPage() {
  const [selectedId, setSelectedId] = useState(conversations[0]?.id ?? "");

  return (
    <div className="flex h-screen flex-col">
      <PageHeader
        title="Inbox"
        description="Realtime webchat and SMS conversations across your team."
        action={<Button variant="outline">New conversation</Button>}
      />
      <div className="grid min-h-0 flex-1 lg:flex lg:min-h-0">
        <ConversationSidebar selectedId={selectedId} onSelect={setSelectedId} />
        <div className="hidden min-h-0 flex-1 lg:flex">
          <ConversationThread conversationId={selectedId} />
        </div>
      </div>
    </div>
  );
}
