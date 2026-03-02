import Link from "next/link";
import { ArrowLeft, Home } from "lucide-react";

export default function WorkOrderDetailPage({
  params,
}: {
  params: { id: string };
}) {
  return (
    <div className="min-h-screen bg-base-200 p-4 pb-8">
      <div className="flex items-center justify-between mb-6">
        <Link
          href="/fieldops/work-orders"
          className="btn btn-sm btn-outline flex items-center gap-1"
        >
          <ArrowLeft size={20} />
          back
        </Link>
        <Link href="/fieldops" className="btn btn-circle btn-outline">
          <Home size={20} />
        </Link>
      </div>

      <div className="max-w-2xl mx-auto space-y-6">
        <div className="rounded-2xl bg-base-100 p-6 shadow-sm">
          <h1 className="text-2xl font-bold">Work Order {params.id}</h1>
        </div>
      </div>
    </div>
  );
}
