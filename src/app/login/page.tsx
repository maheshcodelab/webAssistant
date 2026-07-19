import Link from "next/link";
import { ArrowRight, LockKeyhole, MessageSquareText, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  return (
    <main className="grid min-h-screen bg-card lg:grid-cols-[1fr_520px]">
      <section className="hidden bg-[#0f1720] px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary">
            <MessageSquareText className="h-5 w-5" />
          </div>
          <span className="font-semibold">RelayDesk</span>
        </div>

        <div className="max-w-2xl">
          <p className="mb-4 text-sm font-medium text-[#7dd3fc]">Unified webchat and SMS inbox</p>
          <h1 className="text-5xl font-semibold leading-tight tracking-normal">
            Convert website conversations into fast customer follow-up.
          </h1>
          <div className="mt-10 grid grid-cols-3 gap-4">
            {["Realtime handoff", "SMS continuity", "Team ownership"].map((item) => (
              <div key={item} className="rounded-md border border-white/10 bg-white/5 p-4">
                <ShieldCheck className="mb-3 h-5 w-5 text-[#7dd3fc]" />
                <p className="text-sm font-medium">{item}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-sm text-white/60">Production dashboard preview for SaaS operators.</p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <MessageSquareText className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-semibold">RelayDesk</h1>
            <p className="text-sm text-muted-foreground">Sign in to manage customer conversations.</p>
          </div>

          <div className="mb-6">
            <h2 className="text-2xl font-semibold tracking-normal">Welcome back</h2>
            <p className="mt-2 text-sm text-muted-foreground">Use your workspace credentials to continue.</p>
          </div>

          <form className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="ava@acme.com" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" placeholder="Enter password" />
            </div>
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-muted-foreground">
                <input className="h-4 w-4 rounded border-input" type="checkbox" />
                Remember me
              </label>
              <Link className="font-medium text-primary" href="/login">
                Reset password
              </Link>
            </div>
            <Button asChild className="w-full">
              <Link href="/inbox">
                Sign in
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </form>

          <div className="mt-6 flex items-center gap-2 rounded-md bg-muted p-3 text-sm text-muted-foreground">
            <LockKeyhole className="h-4 w-4 shrink-0" />
            JWT sessions, tenant-scoped roles, and protected dashboard routes.
          </div>
        </div>
      </section>
    </main>
  );
}
