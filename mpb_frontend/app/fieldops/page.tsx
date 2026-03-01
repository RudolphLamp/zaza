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

export default function FieldOpsDashboardPage() {
  return (
    <div className="min-h-screen bg-base-200">
      <header className="mx-auto flex w-full max-w-md items-center justify-between px-4 py-4 sm:max-w-2xl">
        <div className="w-full text-center text-lg font-semibold">Welcome</div>
        <button className="btn btn-ghost btn-circle" aria-label="Notifications">
          <Bell className="h-6 w-6" />
        </button>
      </header>

      <main className="mx-auto w-full max-w-md px-4 pb-8 sm:max-w-2xl">
        <div className="grid grid-cols-2 gap-4">
          <Tile href="/fieldops/work-orders" label="Work Orders" Icon={ClipboardList} />
          <Tile href="/fieldops/team" label="Team" Icon={Users} />
          <Tile href="/fieldops/completed-jobs" label="Completed Jobs" Icon={CheckCircle2} />
          <Tile href="/fieldops/availability" label="Availability" Icon={BadgeCheck} />
        </div>
      </main>
    </div>
  );
}