"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Inbox, MessageSquareText, Palette, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/inbox", label: "Inbox", icon: Inbox },
  { href: "/conversations", label: "Threads", icon: MessageSquareText },
  { href: "/settings/widget", label: "Widget", icon: Palette },
  { href: "/settings", label: "Settings", icon: Settings }
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 grid h-16 grid-cols-4 border-t bg-card lg:hidden">
      {items.map((item) => {
        const active = pathname === item.href || (item.href !== "/settings" && pathname.startsWith(item.href));
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center justify-center gap-1 text-[11px] font-medium text-muted-foreground",
              active && "text-primary"
            )}
          >
            <Icon className="h-5 w-5" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
