import Link from "next/link";
import { Bell, ClipboardList, Users, CheckCircle2, BadgeCheck } from "lucide-react";

function Tile({
  href,
  label,
  Icon,
}: {
  href: string;
  label: string;
  Icon: React.ElementType;
}) {
  return (
    <Link
      href={href}
      className="flex flex-col items-center gap-2 rounded-2xl bg-base-100 p-5 shadow-sm hover:shadow-md transition active:scale-[0.99]"
    >
      <div className="flex h-24 w-24 items-center justify-center rounded-full border border-base-300">
        <Icon className="h-10 w-10" />
      </div>
      <div className="text-sm font-medium">{label}</div>
    </Link>
  );
}

//Non-clickable Availability card. This is currently a UI placeholder.
export function AvailabilityCard() {
  //TODO:
  // Availability logic still to be defined.
  // Not sure yet whether workers manually set it
  // or if it is derived from the database.

  const status = "Available"; //hardcoded value

  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl bg-base-100 p-5 shadow-sm">
      <div className="flex h-24 w-24 items-center justify-center rounded-full border border-base-300">
        <span
          className={`text-sm font-semibold ${
            status === "Available" ? "text-success" : "text-error"
          }`}
        >
          {status}
        </span>
      </div>

      <div className="text-sm font-medium">Availability</div>
    </div>
  );
}

export default function FieldOpsDashboardPage() {
  return (
    <div className="min-h-screen bg-base-200">
      <header className="px-4 py-4">
        <div className="mx-auto w-full max-w-md sm:max-w-2xl flex items-center justify-between">
          <h1 className="text-lg font-semibold">Welcome</h1>
          <Link href="/fieldops/notifications" className="btn btn-ghost btn-circle" aria-label="Notifications">
            <Bell className="h-6 w-6" />
          </Link>
        </div>
      </header>

      <main className="px-4 pb-8">
        <div className="mx-auto w-full max-w-md sm:max-w-2xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Tile href="/fieldops/work-orders" label="Work Orders" Icon={ClipboardList} />
            <Tile href="/fieldops/team" label="Team" Icon={Users} />
            <Tile href="/fieldops/completed-jobs" label="Completed Jobs" Icon={CheckCircle2} />
            <AvailabilityCard/>
          </div>
        </div>
      </main>
    </div>
  );
}