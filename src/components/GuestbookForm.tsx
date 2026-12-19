import { type FormEvent, useEffect, useRef, useState } from 'react';
import { AlertCircle, Check } from 'lucide-react';
import type { GuestbookValidationError } from '../types/guestbook';
import {
  MAX_AUTHOR_LENGTH,
  MAX_MESSAGE_LENGTH,
  validateGuestbookInput,
} from '../utils/guestbook';

interface GuestbookFormProps {
  onAddEntry: (author: string, message: string) => Promise<void>;
}

export function GuestbookForm({ onAddEntry }: GuestbookFormProps) {
  const [author, setAuthor] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<GuestbookValidationError | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const authorInputRef = useRef<HTMLInputElement>(null);
  const messageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!submittedNotice) return;
    const timer = window.setTimeout(() => setSubmittedNotice(false), 2600);
    return () => window.clearTimeout(timer);
  }, [submittedNotice]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const validationError = validateGuestbookInput(author, message);

    if (validationError) {
      setError(validationError);
      setSubmitError(null);
      setSubmittedNotice(false);
      if (validationError.field === 'message') {
        messageInputRef.current?.focus();
      } else {
        authorInputRef.current?.focus();
      }
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSubmitError(null);

    try {
      await onAddEntry(author.trim(), message.trim());
      setAuthor('');
      setMessage('');
      setSubmittedNotice(true);
      authorInputRef.current?.focus();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : '메시지를 등록하는 중 문제가 발생했습니다.';
      setSubmitError(msg);
      setSubmittedNotice(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAuthorChange = (value: string) => {
    setAuthor(value);
    if (error && (error.field === 'author' || error.field === 'both')) {
      setError(null);
    }
    if (submitError) setSubmitError(null);
    if (submittedNotice) setSubmittedNotice(false);
  };

  const handleMessageChange = (value: string) => {
    setMessage(value);
    if (error && (error.field === 'message' || error.field === 'both')) {
      setError(null);
    }
    if (submitError) setSubmitError(null);
    if (submittedNotice) setSubmittedNotice(false);
  };

  const authorHasError = error?.field === 'author' || error?.field === 'both';
  const messageHasError = error?.field === 'message' || error?.field === 'both';
  const feedbackError = error?.text ?? submitError;

  return (
    <section
      aria-label="방명록 작성"
      className="bg-white border border-hairline rounded-2xl p-6 sm:p-8"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-3 space-y-2">
            <label
              htmlFor="guestbook-author"
              className="block text-sm font-semibold text-ink"
            >
              작성자 이름
            </label>
            <input
              ref={authorInputRef}
              id="guestbook-author"
              name="author"
              type="text"
              value={author}
              onChange={(event) => handleAuthorChange(event.target.value)}
              maxLength={MAX_AUTHOR_LENGTH}
              autoComplete="nickname"
              placeholder="예: 감자도리"
              aria-invalid={authorHasError}
              aria-describedby={authorHasError ? 'guestbook-feedback' : undefined}
              className={`w-full min-h-[44px] px-4 py-2.5 text-[15px] text-ink bg-paper placeholder:text-[#9C968A] rounded-xl border transition-colors focus:outline-none focus:bg-white ${
                authorHasError
                  ? 'border-[#C2410C] focus:border-[#C2410C] focus:ring-2 focus:ring-[#C2410C]/15'
                  : 'border-hairline focus:border-[#D4A004] focus:ring-2 focus:ring-mustard/25'
              }`}
            />
          </div>

          <div className="md:col-span-7 space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="guestbook-message"
                className="block text-sm font-semibold text-ink"
              >
                한 줄 메시지
              </label>
              <span
                className="text-xs text-stone-muted tabular-nums"
                aria-hidden="true"
              >
                {message.length} / {MAX_MESSAGE_LENGTH}
              </span>
            </div>
            <input
              ref={messageInputRef}
              id="guestbook-message"
              name="message"
              type="text"
              value={message}
              onChange={(event) => handleMessageChange(event.target.value)}
              maxLength={MAX_MESSAGE_LENGTH}
              placeholder="짧은 인사나 오늘의 기분을 남겨 주세요."
              aria-invalid={messageHasError}
              aria-describedby={messageHasError ? 'guestbook-feedback' : undefined}
              className={`w-full min-h-[44px] px-4 py-2.5 text-[15px] text-ink bg-paper placeholder:text-[#9C968A] rounded-xl border transition-colors focus:outline-none focus:bg-white ${
                messageHasError
                  ? 'border-[#C2410C] focus:border-[#C2410C] focus:ring-2 focus:ring-[#C2410C]/15'
                  : 'border-hairline focus:border-[#D4A004] focus:ring-2 focus:ring-mustard/25'
              }`}
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-[44px] px-5 py-2.5 text-sm font-bold text-ink bg-mustard hover:bg-mustard-hover disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.99] rounded-xl transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#B88600]"
            >
              {isSubmitting ? '등록 중...' : '등록하기'}
            </button>
          </div>
        </div>

        {(feedbackError || submittedNotice) && (
          <div
            id="guestbook-feedback"
            role={feedbackError ? 'alert' : 'status'}
            aria-live={feedbackError ? 'assertive' : 'polite'}
            className={`flex items-center gap-2 text-sm font-medium ${
              feedbackError ? 'text-[#B43B0B]' : 'text-[#3F5E36]'
            }`}
          >
            {feedbackError ? (
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{feedbackError ?? '방명록에 등록되었습니다.'}</span>
          </div>
        )}
      </form>
    </section>
  );
}
