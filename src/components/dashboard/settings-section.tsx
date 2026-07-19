type SettingsSectionProps = {
  title: string;
  description: string;
  children: React.ReactNode;
};

export function SettingsSection({ title, description, children }: SettingsSectionProps) {
  return (
    <section className="rounded-md border bg-card">
      <div className="border-b p-4">
        <h2 className="text-base font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="divide-y">{children}</div>
    </section>
  );
}

type PreferenceRowProps = {
  title: string;
  description: string;
  control: React.ReactNode;
};

export function PreferenceRow({ title, description, control }: PreferenceRowProps) {
  return (
    <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      {control}
    </div>
  );
}
