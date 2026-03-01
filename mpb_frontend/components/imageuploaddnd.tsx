"use client"

import { useDropzone } from "react-dropzone";
import { useState } from "react";
import Image from "next/image";

interface ImageUploadDnDProps {
  onImageChange?: (imageUrls: string[]) => void;
}

export default function ImageUploadDnD({ onImageChange }: ImageUploadDnDProps) {
    const [files, setFiles] = useState<File[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    
    const currentFile = files[currentIndex];
    const preview = currentFile ? URL.createObjectURL(currentFile) : null;
    
    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        accept: { "image/*": [], "video/*": []}, 
        onDrop: (droppedFiles) => {
            const newFiles = [...files, ...droppedFiles];
            setFiles(newFiles);
            const urls = newFiles.map(f => URL.createObjectURL(f));
            onImageChange?.(urls);
        },
    });

    const handlePrevious = () => {
        setCurrentIndex((prev) => (prev === 0 ? files.length - 1 : prev - 1));
    };

    const handleNext = () => {
        setCurrentIndex((prev) => (prev === files.length - 1 ? 0 : prev + 1));
    };

    const handleRemove = (index: number) => {
        const newFiles = files.filter((_, i) => i !== index);
        setFiles(newFiles);
        setCurrentIndex(Math.max(0, Math.min(currentIndex, newFiles.length - 1)));
        const urls = newFiles.map(f => URL.createObjectURL(f));
        onImageChange?.(urls);
    };

    return (
        <div>
            <div className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition
                ${isDragActive ? 'border-blue-500 bg-blue-100' : 'border-gray-300 bg-gray-50'}`} 
                {...getRootProps()}>
                <input {...getInputProps()} />
                {!preview ? (
                    <p className="text-gray-600">Drag and drop files here, or click to select files</p>
                ) : (
                    <div className="space-y-4">
                        <div className="relative">
                            {currentFile?.type.startsWith("image/") ? (
                                <Image  
                                    src={preview}
                                    alt={`Preview ${currentIndex + 1}`}
                                    width={400}
                                    height={200}
                                    className="max-h-64 mx-auto rounded"
                                />
                            ) : (
                                <video
                                    src={preview}
                                    controls
                                    className="max-h-64 mx-auto rounded"
                                />
                            )}
                            {/* delete button overlay */}
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleRemove(currentIndex);
                                }}
                                className="btn btn-xs btn-error absolute top-2 right-2"
                            >
                                ✕
                            </button>
                        </div>
                        
                        {/* Navigation Controls */}
                        <div className="flex justify-between items-center gap-4">
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handlePrevious();
                                }}
                                className="btn btn-sm"
                            >
                                ← Previous
                            </button>
                            <span className="text-sm font-semibold">
                                {currentIndex + 1} / {files.length}
                            </span>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleNext();
                                }}
                                className="btn btn-sm"
                            >
                                Next →
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}