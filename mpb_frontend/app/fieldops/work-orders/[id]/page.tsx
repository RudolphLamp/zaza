import { workOrdersData, type WorkOrderId } from "./_data/workOrdersData";
import LeadView from "./_components/LeadView";
import WorkerView from "./_components/WorkerView";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Suspense } from "react";

export default async function WorkOrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams?:Promise<{ role?: string }>;//changed it to a promise 
}) {
  const { id } = await params;
  const resolvedSearchParams = await searchParams; // resolve the searchParams promise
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
  const role = resolvedSearchParams?.role === "worker" ? "worker" : "lead";

  return (
    <Suspense fallback={<div>Loading work order...</div>}>
      {role === "lead" ? (
        <LeadView workOrder={workOrder} />
      ) : (
        <WorkerView workOrder={workOrder} />
      )}
    </Suspense>
  );
}