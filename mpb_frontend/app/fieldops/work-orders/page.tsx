import Link from "next/link";
import { ArrowLeft, Home, ChevronRight } from "lucide-react";

export function WorkOrderCard({
  id,
  title,
  location,
  status,
}: {
  id: string;
  title: string;
  location: string;
  status: string;
}) {
  return (
    <Link
      href={`/fieldops/work-orders/${id}`}
      className="block rounded-2xl bg-base-100 p-5 shadow-sm hover:shadow-md transition active:scale-[0.99] cursor-pointer"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="font-semibold">{id}</div>
          <div>{title}</div>
          <div className="text-sm opacity-70">Location: {location}</div>
          <div className="text-sm mt-1">Status: {status}</div>
        </div>
        <ChevronRight size={20} className="mt-1 opacity-50 flex-shrink-0" />
      </div>
    </Link>
  );
}

export default function WorkOrdersPage() {
  return (
    <div className="min-h-screen bg-base-200 p-4 space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/fieldops"
          className="btn btn-sm btn-outline flex items-center gap-1"
        >
          <ArrowLeft size={20} />
          back
        </Link>

        <h1 className="text-xl font-semibold">My Work Orders</h1>

        <Link href="/fieldops" className="btn btn-circle btn-outline">
          <Home size={20} />
        </Link>
      </div>

      <div className="space-y-4">
        <WorkOrderCard
          id="WO-1"
          title="Fix Leaking Pipe"
          location="Location A"
          status="Pending"
        />
        <WorkOrderCard
          id="WO-2"
          title="Fix Power Cable"
          location="Location B"
          status="Pending"
        />
        <WorkOrderCard
          id="WO-3"
          title="Road Maintenance"
          location="Location X"
          status="Pending"
        />
      </div>
    </div>
  );
}