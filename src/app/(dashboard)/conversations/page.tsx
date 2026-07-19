import { ArrowUpRight, Filter, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { conversations } from "@/data/mock-inbox";
import { cn } from "@/lib/utils";

export default function ConversationsPage() {
  return (
    <div>
      <PageHeader
        title="Conversations"
        description="Triage, assign, and audit every customer thread."
        action={
          <Button variant="outline">
            <Filter className="h-4 w-4" />
            Filters
          </Button>
        }
      />

      <section className="p-4 lg:p-6">
        <div className="mb-4 grid gap-3 sm:grid-cols-3">
          {[
            ["Open", "18"],
            ["Unread", "4"],
            ["Avg response", "3m 12s"]
          ].map(([label, value]) => (
            <div key={label} className="rounded-md border bg-card p-4">
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className="mt-2 text-2xl font-semibold">{value}</p>
            </div>
          ))}
        </div>

        <div className="overflow-hidden rounded-md border bg-card">
          <div className="hidden grid-cols-[1.4fr_120px_120px_140px_80px] border-b bg-muted/60 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground md:grid">
            <span>Customer</span>
            <span>Status</span>
            <span>Owner</span>
            <span>Channel</span>
            <span className="text-right">Open</span>
          </div>
          {conversations.length === 0 ? (
            <EmptyState
              title="No conversations yet"
              description="New webchat and SMS conversations will appear here as visitors start talking."
            />
          ) : (
            conversations.map((conversation) => (
              <div
                key={conversation.id}
                className="grid gap-3 border-b p-4 last:border-b-0 md:grid-cols-[1.4fr_120px_120px_140px_80px] md:items-center"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar>
                    <AvatarFallback>{conversation.customer.initials}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold">{conversation.customer.name}</p>
                      {conversation.unreadCount > 0 ? <Badge>{conversation.unreadCount}</Badge> : null}
                    </div>
                    <p className="truncate text-sm text-muted-foreground">{conversation.preview}</p>
                  </div>
                </div>
                <Badge
                  className="w-fit"
                  variant={conversation.status === "open" ? "secondary" : conversation.status === "pending" ? "warning" : "muted"}
                >
                  {conversation.status}
                </Badge>
                <span className="text-sm">{conversation.assignedTo}</span>
                <span className="text-sm text-muted-foreground">{conversation.channel.toUpperCase()}</span>
                <Button className="justify-self-start md:justify-self-end" size="icon" variant="ghost" aria-label="Open conversation">
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
              </div>
            ))
          )}
        </div>

        <div className="mt-6 rounded-md border bg-card p-4">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            Loading state preview
          </div>
          <div className="space-y-3">
            {[1, 2, 3].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <Skeleton className="h-9 w-9 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className={cn("h-3", item === 2 ? "w-2/3" : "w-1/2")} />
                  <Skeleton className="h-3 w-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
