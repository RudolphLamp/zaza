import { ReactNode } from "react"

interface kanbanContainerProps {
    children?: ReactNode;
}

export default function KanbanContainer({ children }: kanbanContainerProps) {
    return (
        <div className="h-9/10  md:w-full  md:flex  md:gap-y-0 p-5 gap-x-5 ">
            {children}
        </div>
    )
}
