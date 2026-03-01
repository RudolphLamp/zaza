import Link from "next/link";
import { ClipboardList, Users, CheckCircle2, BadgeCheck } from "lucide-react";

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
    <div className="grid grid-cols-2 gap-4">
      <Tile href="/fieldops/work-orders" label="Work Orders" Icon={ClipboardList} />
      <Tile href="/fieldops/team" label="Team" Icon={Users} />
      <Tile href="/fieldops/completed-jobs" label="Completed Jobs" Icon={CheckCircle2} />
      <Tile href="/fieldops/availability" label="Availability" Icon={BadgeCheck} />
    </div>
  );
}