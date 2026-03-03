"use client";

import React, { useState, useCallback, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import { EmblaOptionsType } from "embla-carousel";
import { PrevButton, NextButton, usePrevNextButtons } from "./EmblaCarouselArrowButtons";
import { DotButton, useDotButton } from "./EmblaCarouselDotButton";
interface ImageUploadDnDProps {
  onImageChange?: (imageUrls: string[]) => void;
  options?: EmblaOptionsType;
}

export default function ImageUploadDnD({ onImageChange, options }: ImageUploadDnDProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [emblaRef, emblaApi] = useEmblaCarousel(options);

  // Embla Hooks
  const { selectedIndex, scrollSnaps, onDotButtonClick } = useDotButton(emblaApi);
  const { prevBtnDisabled, nextBtnDisabled, onPrevButtonClick, onNextButtonClick } = 
    usePrevNextButtons(emblaApi);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "image/*": [], "video/*": [] },
    onDrop: (droppedFiles) => {
      const newFiles = [...files, ...droppedFiles];
      setFiles(newFiles);
      const urls = newFiles.map((f) => URL.createObjectURL(f));
      onImageChange?.(urls);
    },
  });

  const handleRemove = (index: number) => {
    const newFiles = files.filter((_, i) => i !== index);
    setFiles(newFiles);
    const urls = newFiles.map((f) => URL.createObjectURL(f));
    onImageChange?.(urls);
  };

  return (
    <div className="space-y-4">
      {/* Dropzone Area */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition
          ${isDragActive ? "border-blue-500 bg-blue-100" : "border-gray-300 bg-gray-50"}`}
      >
        <input {...getInputProps()} />
        <p className="text-gray-600">Drag & drop more files, or click to select</p>
      </div>

      {/* Embla Carousel - Only show if files exist */}
      {files.length > 0 && (
        <div className="embla">
          <div className="embla__viewport" ref={emblaRef}>
            <div className="embla__container">
              {files.map((file, index) => {
                const previewUrl = URL.createObjectURL(file);
                return (
                  <div className="embla__slide" key={index}>
                    <div className="relative h-64 w-full bg-black rounded-lg overflow-hidden">
                      {file.type.startsWith("image/") ? (
                        <Image
                          src={previewUrl}
                          alt={`Preview ${index}`}
                          fill
                          className="object-contain"
                        />
                      ) : (
                        <video src={previewUrl} controls className="h-full w-full" />
                      )}
                      
                      {/* Delete Overlay */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation(); // Prevent trigger dropzone if nested
                          handleRemove(index);
                        }}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600 z-10"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Controls */}
          <div className="embla__controls">
            <div className="embla__buttons">
              <PrevButton onClick={onPrevButtonClick} disabled={prevBtnDisabled} />
              <NextButton onClick={onNextButtonClick} disabled={nextBtnDisabled} />
            </div>

            <div className="embla__dots">
              {scrollSnaps.map((_, index) => (
                <DotButton
                  key={index}
                  onClick={() => onDotButtonClick(index)}
                  className={`embla__dot ${index === selectedIndex ? "embla__dot--selected" : ""}`}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}