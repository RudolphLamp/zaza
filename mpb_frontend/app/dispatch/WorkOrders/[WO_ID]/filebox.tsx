"use client"
import { useState, useRef } from "react"

// ─── Constants ────────────────────────────────────────────────────────────────

const MAX_SIZE_MB = 2

export default function FileInput() {
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)
    const [fileName, setFileName] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)
    const inputRef = useRef<HTMLInputElement>(null)

    // ── Handlers ──────────────────────────────────────────────────────────────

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

    // ── Render ────────────────────────────────────────────────────────────────

    return (
        <fieldset className="fieldset px-4">
            <legend className="fieldset-legend text-black text-left">Upload an image</legend>
            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="file-input bg-white border-gray-800 w-full"
                onChange={handleFileChange}
            />
            <label className="label text-xs text-gray-500">Max size 2Mb</label>
            {error && (
                <p className="text-red-500 text-xs mt-1 px-1">{error}</p>
            )}

            {previewUrl && (
                <div className="mt-3 px-1 flex flex-col gap-2">
                    <img
                        src={previewUrl}
                        alt={fileName ?? "uploaded image"}
                        className="w-full max-h-48 object-cover rounded-lg border-2 border-gray-800"
                    />

                    <button
                        onClick={handleRemove}
                        className="btn btn-xs btn-outline btn-error self-start"
                    >
                        Remove image
                    </button>
                </div>
            )}
        </fieldset>
    )
}