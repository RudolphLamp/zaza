import Link from "next/link";
import { ArrowLeft, Home } from "lucide-react";

export function NotificationCard({ text }: { text: string }) {
  return (
    <div className="rounded-2xl bg-base-100 p-5 shadow-sm">
      <div className="font-medium">{text}</div>
    </div>
  );
}

export default function NotificationsPage() {
  return (
    <div className="min-h-screen bg-base-200 p-4 space-y-6">
      {/*header*/}
      <div className="flex items-center justify-between">
        <Link
          href="/fieldops"
          className="btn btn-sm btn-outline flex items-center gap-1"
        >
          <ArrowLeft size={20} />
          back
        </Link>

        <h1 className="text-xl font-semibold">Notifications</h1>

        <Link href="/fieldops" className="btn btn-circle btn-outline" aria-label="Home">
          <Home size={20} />
        </Link>
      </div>

      {/*hardcoded Notifications list */}
      <div className="space-y-4">
        <NotificationCard text="New work order assigned (WO-4)" />
        <NotificationCard text="WO-2 status updated to In Progress" />
        <NotificationCard text="Reminder: Do something for WO-1" />
        <NotificationCard text="This is a Notification" />
      </div>
    </div>
  );
}