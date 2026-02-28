import KanbanContainer from "../kanbanContainer"
import KanbanElement from "../kanbanElement"
import WoCard from "../WO_Card"

interface WO_Prop {
  params: Promise<{ WO_ID: string }>
}

export default async function WorkOrderManagement({ params }: WO_Prop) {
  const { WO_ID } = await params


  return (
    <div className="min-h-screen h-screen w-full overflow-x-auto bg-gray-300">
      <h1 className="text-black text-5xl w-full h/1/10 text-left p-5">Work Order management for ID:{WO_ID}</h1>
      <KanbanContainer>
        <KanbanElement >
        </KanbanElement>
        <KanbanElement > </KanbanElement>
        <KanbanElement > </KanbanElement>
        <KanbanElement >  </KanbanElement>
      </KanbanContainer>
    </div>
  )
}
