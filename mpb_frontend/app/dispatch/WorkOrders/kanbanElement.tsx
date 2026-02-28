'use client'
import { ReactNode } from "react";

interface kanbanElementProps {
  children?: ReactNode;
}

export default function KanbanElement({ children }: kanbanElementProps) {
  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault(); // allow drop
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const cardId = event.dataTransfer.getData("text"); // get dragged element ID
    const draggedElement = document.getElementById(cardId);
    if (draggedElement) {
      event.currentTarget.appendChild(draggedElement); // move card into this KanbanElement
    }
  };

  return (
    <div
      className="rounded-2xl min-w-sm w-full h-9/10 overflow-y-auto p-5 border-dashed text-black text-center border-black border-4"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {children}
    </div>
  );
}
