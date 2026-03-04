"use client"
import { useState } from "react"

// ─── Props ────────────────────────────────────────────────────────────────────

interface props {
    legend: string
}


export default function DescriptionBox({ legend }: props) {
    // Tracks the current text in the textarea as the user types
    const [description, setDescription] = useState("")

    // Tracks the saved description (only updated when Save is clicked)
    const [savedDescription, setSavedDescription] = useState("")

    // ── Handlers ──────────────────────────────────────────────────────────────

    // Saves the current description
    function handleSave() {
        setSavedDescription(description)
    }

    function handleDelete() {
        setDescription("")
        setSavedDescription("")
    }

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

            <div className="flex gap-2 mt-2">
                <button
                    onClick={handleSave}
                    disabled={description.length === 0}
                    className="btn btn-sm btn-primary"
                >
                    Save
                </button>

               
                <button
                    onClick={handleDelete}
                    disabled={description.length === 0 && savedDescription.length === 0}
                    className="btn btn-sm btn-outline btn-error"
                >
                    Delete
                </button>
            </div>
            {savedDescription.length > 0 && (
                <p className="text-green-600 text-xs mt-1 px-1">✓ Description saved</p>
            )}
        </fieldset>
    )
}