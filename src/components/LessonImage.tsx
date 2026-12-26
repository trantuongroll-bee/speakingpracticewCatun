import { useState } from 'react';

interface LessonImageProps {
  src?: string;
  alt: string;
  fallbackEmoji: string;
  fallbackLabel?: string;
  className?: string;
}

export function LessonImage({
  src,
  alt,
  fallbackEmoji,
  fallbackLabel,
  className = 'w-full h-64 object-cover rounded-2xl',
}: LessonImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-orange-50 dark:from-slate-800 dark:via-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700 text-center p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="text-6xl mb-3" aria-hidden="true">
          {fallbackEmoji}
        </span>
        {fallbackLabel && (
          <p className="font-display text-lg font-semibold text-slate-800 dark:text-slate-100">
            {fallbackLabel}
          </p>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
