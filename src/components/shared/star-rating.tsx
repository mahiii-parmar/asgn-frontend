"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  value?: number;
  onChange?: (value: number) => void;
  readonly?: boolean;
  size?: "sm" | "md" | "lg";
}

const sizes = { sm: "h-4 w-4", md: "h-5 w-5", lg: "h-6 w-6" };

export function StarRating({ value = 0, onChange, readonly, size = "md" }: StarRatingProps) {
  const [hover, setHover] = useState(0);

  return (
    <div className="flex items-center gap-0.5" role="group" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          className={cn("transition-colors", !readonly && "cursor-pointer hover:scale-110")}
          onClick={() => onChange?.(star)}
          onMouseEnter={() => !readonly && setHover(star)}
          onMouseLeave={() => !readonly && setHover(0)}
          aria-label={`Rate ${star} stars`}
        >
          <Star
            className={cn(
              sizes[size],
              (hover || value) >= star
                ? "fill-amber-400 text-amber-400"
                : "text-slate-300 dark:text-slate-600"
            )}
          />
        </button>
      ))}
    </div>
  );
}
