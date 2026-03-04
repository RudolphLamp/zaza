"use client"
import {useState, useRef} from "react"
const MAX_SIZE_MB = 2

export default function FileInput() {
    const [previewUrl, setPreviewUrl] = useState<string | null>
    const [fileName, setFileName] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)
    const inputRef = useRef<HTMLInputElement>(null)

    //Handlers
    return (
        <fieldset className="fieldset px-4 ">
            <legend className="fieldset-legend text-black text-left ">Upload an image</legend>
            <input type="file" className="file-input  bg-white border-gray-800 w-full " />
            <label className="label">Max size 2Mb</label>
        </fieldset>
    )
}