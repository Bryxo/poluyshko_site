"use client";

import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";

interface ImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  max?: number;
  label?: string;
}

/* Переиспользуемый компонент загрузки изображений.
   Хранит картинки как base64-data URL прямо в state (и потом в БД). */
export function ImageUploader({
  images,
  onChange,
  max = 3,
  label = "Прикрепить фото",
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");

  function handleFiles(files: FileList | null) {
    if (!files) return;
    setError("");
    const remaining = max - images.length;
    if (remaining <= 0) {
      setError(`Можно прикрепить не более ${max} фото`);
      return;
    }
    const toRead = Array.from(files).slice(0, remaining);
    const newImages: string[] = [];
    let processed = 0;

    toRead.forEach((file) => {
      if (!file.type.startsWith("image/")) {
        setError("Только изображения (JPG, PNG, GIF)");
        processed++;
        if (processed === toRead.length) {
          if (newImages.length) onChange([...images, ...newImages]);
        }
        return;
      }
      if (file.size > 1_500_000) {
        setError(`Файл «${file.name}» больше 1 МБ — пропущен`);
        processed++;
        if (processed === toRead.length) {
          if (newImages.length) onChange([...images, ...newImages]);
        }
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          newImages.push(reader.result);
        }
        processed++;
        if (processed === toRead.length) {
          if (newImages.length) onChange([...images, ...newImages]);
        }
      };
      reader.onerror = () => {
        processed++;
        if (processed === toRead.length && newImages.length) {
          onChange([...images, ...newImages]);
        }
      };
      reader.readAsDataURL(file);
    });
  }

  function removeImage(idx: number) {
    const next = images.filter((_, i) => i !== idx);
    onChange(next);
  }

  return (
    <div>
      <div className="flex items-center gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={images.length >= max}
          className="flex items-center gap-2 rounded-xl bg-sage-light text-pine px-4 py-3 font-sans font-bold hover:bg-sun-soft transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ImagePlus size={20} />
          {label}
        </button>
        <span className="font-sans text-xs text-ink/60">
          {images.length} / {max} · до 1 МБ каждое
        </span>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {error && (
        <p className="font-sans text-sm text-destructive bg-destructive/10 rounded-xl p-2 mt-2">
          {error}
        </p>
      )}

      {images.length > 0 && (
        <div className="mt-3 flex gap-2 flex-wrap">
          {images.map((img, i) => (
            <div key={i} className="relative">
              { }
              <img
                src={img}
                alt={`Фото ${i + 1}`}
                className="h-20 w-20 object-cover rounded-xl border-2 border-soft"
              />
              <button
                type="button"
                onClick={() => removeImage(i)}
                className="absolute -top-2 -right-2 bg-destructive text-white rounded-full h-6 w-6 flex items-center justify-center hover:bg-destructive/80 transition-colors"
                aria-label={`Удалить фото ${i + 1}`}
              >
                <X size={14} strokeWidth={3} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
