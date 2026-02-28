// app/dispatch/WorkOrders/[WO_ID]/page.tsx
interface WO_Prop {
  params: Promise<{ WO_ID: string }>
}

export default async function WorkOrderManagement({ params }: WO_Prop) {
  const { WO_ID } = await params
  return <h1 className="text-black">Work Order ID: {WO_ID}</h1>
}
