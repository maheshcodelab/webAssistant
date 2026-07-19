"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Inbox, MessageSquareText, Palette, Settings, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const items = [
  { href: "/inbox", label: "Inbox", icon: Inbox, badge: "4" },
  { href: "/conversations", label: "Conversations", icon: MessageSquareText },
  { href: "/settings/widget", label: "Widget", icon: Palette },
  { href: "/settings", label: "Settings", icon: Settings }
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden h-screen w-64 shrink-0 border-r bg-card lg:flex lg:flex-col">
      <div className="flex h-16 items-center gap-3 border-b px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <Zap className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-semibold">RelayDesk</p>
          <p className="text-xs text-muted-foreground">Acme Services</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {items.map((item) => {
          const active = pathname === item.href || (item.href !== "/settings" && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center justify-between rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                active && "bg-secondary text-secondary-foreground"
              )}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4" />
                {item.label}
              </span>
              {item.badge ? <Badge>{item.badge}</Badge> : null}
            </Link>
          );
        })}
      </nav>

      <div className="border-t p-4">
        <div className="flex items-center gap-3 rounded-md bg-muted p-3">
          <div className="relative">
            <Bell className="h-4 w-4 text-primary" />
            <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-destructive" />
          </div>
          <div>
            <p className="text-xs font-semibold">Realtime connected</p>
            <p className="text-xs text-muted-foreground">4 unread conversations</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
