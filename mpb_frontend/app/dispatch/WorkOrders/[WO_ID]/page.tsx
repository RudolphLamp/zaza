import KanbanContainer from "../kanbanContainer"
import KanbanElement from "../kanbanElement"
import DescriptionBox from "./descriptionBox"
import FileInput from "./filebox"

interface WO_Prop {
  params: Promise<{ WO_ID: string }>
}

export default async function WorkOrderManagement({ params }: WO_Prop) {
  const { WO_ID } = await params


  return (
    <div className="min-h-screen h-screen w-full overflow-x-auto bg-white">
      <h1 className="text-black text-3xl text-center  md:text-5xl  w-full h/1/10 md:text-left p-5">Work Order management for ID:{WO_ID}</h1>
      <KanbanContainer>

        <KanbanElement title="Pending">
          <DescriptionBox />
          <FileInput />
        </KanbanElement>
        <KanbanElement title="In progress">

        </KanbanElement>
        <KanbanElement title="Quality Check">

        </KanbanElement>
        <KanbanElement title="Resolved">

        </KanbanElement>

      </KanbanContainer>
    </div>
  )
}
