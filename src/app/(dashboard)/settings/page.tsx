import { Save } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { PreferenceRow, SettingsSection } from "@/components/dashboard/settings-section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function SettingsPage() {
  return (
    <div>
      <PageHeader
        title="Settings"
        description="Manage workspace identity, routing, SMS, and team controls."
        action={
          <Button>
            <Save className="h-4 w-4" />
            Save changes
          </Button>
        }
      />

      <div className="grid gap-5 p-4 lg:max-w-5xl lg:p-6">
        <SettingsSection title="Workspace" description="Tenant-level details used across the dashboard and widget.">
          <div className="grid gap-4 p-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="businessName">Business name</Label>
              <Input id="businessName" defaultValue="Acme Services" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="timezone">Timezone</Label>
              <Input id="timezone" defaultValue="America/Los_Angeles" />
            </div>
          </div>
        </SettingsSection>

        <SettingsSection title="Routing" description="Control assignment behavior and realtime agent notifications.">
          <PreferenceRow
            title="Auto-assign new conversations"
            description="Route new conversations to available agents when they arrive."
            control={<Switch defaultChecked />}
          />
          <PreferenceRow
            title="Notify owners on high-priority threads"
            description="Escalate unread VIP and urgent conversations after five minutes."
            control={<Switch defaultChecked />}
          />
        </SettingsSection>

        <SettingsSection title="SMS" description="Configure continuation messaging and delivery behavior.">
          <PreferenceRow
            title="SMS fallback"
            description="Allow agents to continue webchat conversations by SMS after consent."
            control={<Switch defaultChecked />}
          />
          <PreferenceRow
            title="Delivery receipts"
            description="Show sent, delivered, failed, and read states in the message timeline."
            control={<Switch defaultChecked />}
          />
        </SettingsSection>
      </div>
    </div>
  );
}
