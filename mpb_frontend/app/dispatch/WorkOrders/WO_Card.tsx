'use client'

import { useRouter } from "next/navigation";


interface woCardProp {
    faultID?: string;
    category?: string;
    location?: string;
    priorty?: string;
    imgSrc?: string;
    id?: string;
}

export default function WoCard({ faultID, category, location, priorty, imgSrc, id }: woCardProp) {
    const handleDragStart = (event: React.DragEvent<HTMLDivElement>) => {
        event.dataTransfer.setData("text", event.currentTarget.id); // store ID
    };
    const router = useRouter();

    const pageChange = () => {
        router.push(`/dispatch/WorkOrders/${id}`)
    }

    return (
        <div
            id={id || "0"}
            draggable="true"
            onDragStart={handleDragStart}
            onClick={pageChange}
            className="card card-side mx-5 h-25/100 my-4 hover:scale-[1.02] hover:cursor-pointer transition-all ease-in-out duration-300 bg-white shadow-lg">

            <div className="card-body items-center">
                <h1>Fault ID: {id || "0000000"}</h1>
                <h1>Category: {category || "Power"}</h1>
                <h1>Location: {location || "Pretoria"}</h1>
                <h1>Priority: {priorty || "High"}</h1>
            </div>

            <div className="lg:block rounded-2xl bg-gray-200 p-4 m-2 w-3/10"></div>
        </div>
    );
}
