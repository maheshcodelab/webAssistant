import { Wifi } from "lucide-react";

type PageHeaderProps = {
  title: string;
  description: string;
  action?: React.ReactNode;
};

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-3 border-b bg-card px-4 py-4 sm:flex-row sm:items-center sm:justify-between lg:px-6">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-semibold tracking-normal">{title}</h1>
          <span className="hidden items-center gap-1 rounded-full bg-secondary px-2 py-1 text-xs font-medium text-secondary-foreground sm:inline-flex">
            <Wifi className="h-3 w-3" />
            Live
          </span>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      {action}
    </header>
  );
}
