import type { WorkOrder } from "../_data/workOrdersData";
import WorkOrderShared from "./WorkOrderShared";

export default function WorkerView({ workOrder }: { workOrder: WorkOrder }) {
  return <WorkOrderShared workOrder={workOrder} />;
}