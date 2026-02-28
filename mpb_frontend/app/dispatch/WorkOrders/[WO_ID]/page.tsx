import KanbanContainer from "../kanbanContainer"
import KanbanElement from "../kanbanElement"
import WoCard from "../WO_Card"
import woCard from "../WO_Card"
// app/dispatch/WorkOrders/[WO_ID]/page.tsx
interface WO_Prop {
  params: Promise<{ WO_ID: string }>
}

export default async function WorkOrderManagement({ params }: WO_Prop) {
  const { WO_ID } = await params

  return (
    <div className=" h-screen w-full bg-gray-300">
      <h1 className="text-black text-5xl w-full h/1/10 text-left p-5">Work Order management</h1>
      <h3 className="text-black text-2xl w-full h-1/10 text-left p-2">A specific work orders details will be shown here</h3>
      <KanbanContainer>
        <KanbanElement>
          <WoCard />
        </KanbanElement>
        <KanbanElement> in progress</KanbanElement>
        <KanbanElement> quality check</KanbanElement>
        <KanbanElement> review </KanbanElement>
      </KanbanContainer>
    </div>
  )
}
