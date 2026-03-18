'use client';

import React, { useState } from 'react';
import { Star } from 'lucide-react';
import clsx from 'clsx';

interface StarRatingProps {
  rating: number;
  size?: 'sm' | 'md' | 'lg';
  showCount?: number;
  interactive?: boolean;
  onRate?: (rating: number) => void;
  className?: string;
}

const sizeMap = {
  sm: 'w-3.5 h-3.5',
  md: 'w-4.5 h-4.5',
  lg: 'w-6 h-6',
};

const textSizeMap = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
};

export default function StarRating({
  rating,
  size = 'md',
  showCount,
  interactive = false,
  onRate,
  className,
}: StarRatingProps) {
  const [hovered, setHovered] = useState<number | null>(null);

  const starSize = sizeMap[size];
  const textSize = textSizeMap[size];
  const displayRating = hovered !== null ? hovered : rating;

  return (
    <div className={clsx('flex items-center gap-1', className)}>
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = displayRating >= star;
          const partial = !filled && displayRating >= star - 0.5;

          return (
            <button
              key={star}
              type={interactive ? 'button' : 'button'}
              disabled={!interactive}
              onClick={() => interactive && onRate?.(star)}
              onMouseEnter={() => interactive && setHovered(star)}
              onMouseLeave={() => interactive && setHovered(null)}
              className={clsx(
                'relative focus:outline-none',
                interactive && 'cursor-pointer hover:scale-110 transition-transform',
                !interactive && 'cursor-default'
              )}
              aria-label={interactive ? `Rate ${star} stars` : undefined}
            >
              {partial ? (
                <span className="relative inline-block">
                  {/* Empty star background */}
                  <Star
                    className={clsx(starSize, 'text-gray-200')}
                    fill="currentColor"
                  />
                  {/* Filled half overlay */}
                  <span
                    className="absolute inset-0 overflow-hidden"
                    style={{ width: '50%' }}
                  >
                    <Star
                      className={clsx(starSize, 'text-amber-400')}
                      fill="currentColor"
                    />
                  </span>
                </span>
              ) : (
                <Star
                  className={clsx(
                    starSize,
                    filled
                      ? 'text-amber-400'
                      : 'text-gray-200'
                  )}
                  fill="currentColor"
                />
              )}
            </button>
          );
        })}
      </div>

      {(rating > 0 || showCount !== undefined) && (
        <div className={clsx('flex items-center gap-1', textSize)}>
          {rating > 0 && (
            <span className="font-semibold text-gray-800">
              {rating.toFixed(1)}
            </span>
          )}
          {showCount !== undefined && (
            <span className="text-gray-500">
              ({showCount.toLocaleString()})
            </span>
          )}
        </div>
      )}
    </div>
  );
}
