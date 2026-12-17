"use client";

import { useRef } from "react";

type FileUploaderProps = {
  value?: File;
  onChange: (file: File | undefined) => void;
  maxSize?: number;
};

export function FileUploader({
  value,
  onChange,
  maxSize = 5 * 1024 * 1024,
}: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (file.size > maxSize) {
      alert("Image size must be 5 MB or smaller");
      e.target.value = "";
      return;
    }

    const acceptedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!acceptedTypes.includes(file.type)) {
      alert("Only JPEG, PNG, and WebP images are allowed");
      e.target.value = "";
      return;
    }

    onChange(file);
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleChange}
        className="hidden"
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="w-full rounded-lg border-2 border-dashed p-6 text-center hover:bg-muted"
      >
        {value ? value.name : "Click to upload image"}
      </button>
    </div>
  );
}