import { Trash2 } from 'lucide-react';
import type { GuestbookEntry } from '../types/guestbook';

interface GuestbookCardProps {
  entry: GuestbookEntry;
  isNewest?: boolean;
  isDeleting?: boolean;
  onDelete: (id: string) => void;
}

export function GuestbookCard({
  entry,
  isNewest = false,
  isDeleting = false,
  onDelete,
}: GuestbookCardProps) {
  return (
    <article
      className={`group flex flex-col justify-between bg-white border border-hairline rounded-2xl p-6 transition-colors duration-150 hover:border-[#D5CFC2] ${
        isNewest ? 'animate-card-enter' : ''
      } ${isDeleting ? 'opacity-60' : ''}`}
    >
      <p className="text-[15px] leading-relaxed text-ink break-words whitespace-pre-wrap min-h-[3.25rem]">
        {entry.message}
      </p>

      <div className="mt-5 pt-4 border-t border-[#EFECE5] flex items-center justify-between gap-3">
        <div className="min-w-0 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px]">
          <span className="font-semibold text-ink truncate max-w-[140px]">
            {entry.author}
          </span>
          <span className="text-[#C7C1B5]" aria-hidden="true">
            ·
          </span>
          <time className="text-stone-muted tabular-nums whitespace-nowrap">
            {entry.createdAt}
          </time>
        </div>

        <button
          type="button"
          onClick={() => onDelete(entry.id)}
          disabled={isDeleting}
          aria-label={`${entry.author}님의 메시지 삭제`}
          title="삭제"
          className="inline-flex items-center justify-center w-8 h-8 -mr-1.5 rounded-lg text-[#9C968A] hover:text-[#B43B0B] hover:bg-[#FAF1EC] disabled:cursor-not-allowed disabled:opacity-50 transition-colors duration-150 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B43B0B]/30"
        >
          <Trash2 className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
