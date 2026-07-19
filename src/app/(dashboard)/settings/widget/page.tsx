"use client";

import { useState } from "react";
import { Eye, MessageCircle, Save } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

const swatches = ["#0e7490", "#047857", "#c2410c", "#7c3aed", "#111827"];

export default function WidgetCustomizationPage() {
  const [primaryColor, setPrimaryColor] = useState(swatches[0]);
  const [launcherText, setLauncherText] = useState("Chat with us");
  const [welcomeMessage, setWelcomeMessage] = useState("Hi! How can we help today?");

  return (
    <div>
      <PageHeader
        title="Widget customization"
        description="Tune the embedded chat experience before publishing to customer websites."
        action={
          <Button>
            <Save className="h-4 w-4" />
            Publish
          </Button>
        }
      />

      <div className="grid gap-5 p-4 lg:grid-cols-[420px_1fr] lg:p-6">
        <section className="rounded-md border bg-card">
          <div className="border-b p-4">
            <h2 className="text-base font-semibold">Appearance</h2>
            <p className="mt-1 text-sm text-muted-foreground">Colors and copy shown in the floating website widget.</p>
          </div>
          <div className="space-y-5 p-4">
            <div className="space-y-2">
              <Label>Primary color</Label>
              <div className="flex gap-2">
                {swatches.map((color) => (
                  <button
                    key={color}
                    className="h-8 w-8 rounded-full border-2"
                    style={{
                      backgroundColor: color,
                      borderColor: primaryColor === color ? "#111827" : "transparent"
                    }}
                    aria-label={`Use color ${color}`}
                    onClick={() => setPrimaryColor(color)}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="launcherText">Launcher text</Label>
              <Input id="launcherText" value={launcherText} onChange={(event) => setLauncherText(event.target.value)} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="welcomeMessage">Welcome message</Label>
              <Input id="welcomeMessage" value={welcomeMessage} onChange={(event) => setWelcomeMessage(event.target.value)} />
            </div>

            <div className="flex items-center justify-between rounded-md border p-3">
              <div>
                <p className="text-sm font-medium">Require phone number</p>
                <p className="text-sm text-muted-foreground">Collect consent before SMS handoff.</p>
              </div>
              <Switch defaultChecked />
            </div>
          </div>
        </section>

        <section className="min-h-[620px] rounded-md border bg-[#eef2f5] p-4">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
            <Eye className="h-4 w-4" />
            Live responsive preview
          </div>
          <div className="relative mx-auto h-[560px] max-w-sm overflow-hidden rounded-[28px] border bg-white shadow-sm">
            <div className="border-b p-4" style={{ backgroundColor: primaryColor, color: "white" }}>
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Acme Services</p>
                  <p className="text-xs opacity-85">Typically replies in 3 minutes</p>
                </div>
              </div>
            </div>
            <div className="space-y-3 p-4">
              <div className="max-w-[80%] rounded-md bg-muted p-3 text-sm">{welcomeMessage}</div>
              <div className="ml-auto max-w-[78%] rounded-md p-3 text-sm text-white" style={{ backgroundColor: primaryColor }}>
                I need help rescheduling.
              </div>
              <div className="max-w-[82%] rounded-md bg-muted p-3 text-sm">Sure. What time works best?</div>
            </div>
            <div className="absolute bottom-20 left-4 right-4">
              <Input placeholder="Write a message..." />
            </div>
            <button
              className="absolute bottom-4 right-4 flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-white shadow-lg"
              style={{ backgroundColor: primaryColor }}
            >
              <MessageCircle className="h-4 w-4" />
              {launcherText}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
