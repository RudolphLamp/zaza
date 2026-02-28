'use client'
import { ReactNode } from "react";

interface kanbanElementProps {
    children?: ReactNode;
    title: string
}

export default function KanbanElement({ children, title }: kanbanElementProps) {
    const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
    };

    const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        const cardId = event.dataTransfer.getData("text");
        const draggedElement = document.getElementById(cardId);
        if (draggedElement) {
            event.currentTarget.appendChild(draggedElement);
        }
    };


    const sharedStyles = "rounded-2xl border-4 border-dashed border-black bg-gray-100 text-black text-center w-full min-w-xs";

    return (

        <>
            <div
                className={`${sharedStyles} hidden md:block h-9/10 overflow-y-auto z-10 py-5 `}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
            >
                <h1 className="text-3xl font-bold text-left px-4">{title}</h1>
                <div className="divider divider-neutral w-full my-4 "></div>

            
                {children}

            </div>
            
        </>

    );
}
/* Mobile version currently broken
           <div className={`collapse collapse-arrow md:hidden ${sharedStyles} z-0 my-20 max-h-1/2 overflow-y-auto`}>
                <input type="checkbox" className="peer" />

                <div className="collapse-title p-5 pb-0">
                    <h1 className="text-3xl font-bold text-center">{title}</h1>
                    <div className="divider divider-neutral w-full m-0 mt-2 "></div>
                </div>


                <div className="collapse-content px-5  ">
                    <div className="pt-4 pb-2">
                        {children}
                    </div>
                </div>
            </div>
*/