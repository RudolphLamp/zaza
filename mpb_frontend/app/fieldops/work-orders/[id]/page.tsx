import { workOrdersData, type WorkOrderId } from "./_data/workOrdersData";
import LeadView from "./_components/LeadView";
import WorkerView from "./_components/WorkerView";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function WorkOrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams?: { role?: string };
}) {
  const { id } = await params;
  const workOrder = workOrdersData[id as WorkOrderId];

  if (!workOrder) {
    return (
      <div className="min-h-screen bg-base-200 p-4">
        <Link
          href="/fieldops/work-orders"
          className="btn btn-sm btn-outline flex items-center gap-1"
        >
          <ArrowLeft size={20} />
          back
        </Link>
        <div className="mt-6 alert alert-error">
          <span>Work order {id} not found</span>
        </div>
      </div>
    );
  }

  // TEMP until backend/auth role exists
  const role = searchParams?.role === "lead" ? "lead" : "worker";

  return role === "worker" ? (
    <LeadView workOrder={workOrder} />
  ) : (
    <WorkerView workOrder={workOrder} />
  );
}