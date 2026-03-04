"use client"
import {useState, useRef} from "react"
const MAX_SIZE_MB = 2

export default function FileInput() {
    const [previewUrl, setPreviewUrl] = useState<string | null>
    const [fileName, setFileName] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)
    const inputRef = useRef<HTMLInputElement>(null)

    //Handlers
    function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0] ?? null

        setError(null)
        setPreviewUrl(null)
        setFileName(null)

        if (!file) return

        if (file.size > MAX_SIZE_MB * 1024 * 1024) {
            setError(`File is too large. Max size is ${MAX_SIZE_MB}MB.`)
            if (inputRef.current) inputRef.current.value = ""
            return
        }

        setFileName(file.name)
        setPreviewUrl(URL.createObjectURL(file))
    }

    function handleRemove() {
        setPreviewUrl(null)
        setFileName(null)
        setError(null)
        if (inputRef.current) inputRef.current.value = ""
    }

    return (
        <fieldset className="fieldset px-4 ">
            <legend className="fieldset-legend text-black text-left ">Upload an image</legend>
            <input type="file" className="file-input  bg-white border-gray-800 w-full " />
            <label className="label">Max size 2Mb</label>
        </fieldset>
    )
}