"use client"
import { useState } from "react"

interface props {
    legend: string
}

export default function DescriptionBox({ legend }: props) {
    const [description, setDescription] = useState("")

    return (
        <fieldset className="fieldset w-full px-4 text-left">
           
            <legend className="fieldset-legend text-black">{legend}</legend>

            <textarea
                className="textarea h-24 w-full bg-white border-2 border-gray-800"
                placeholder="details..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
            />
            
            {description.length > 0 && (
                <label className="label text-xs text-gray-500">{description.length} characters</label>
            )}
        </fieldset>
    )
}