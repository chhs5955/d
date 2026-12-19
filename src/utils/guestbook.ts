import type { GuestbookValidationError } from '../types/guestbook';

export const MAX_AUTHOR_LENGTH = 20;
export const MAX_MESSAGE_LENGTH = 120;

export function formatTimestamp(date: Date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

export function validateGuestbookInput(
  rawAuthor: string,
  rawMessage: string
): GuestbookValidationError | null {
  const author = rawAuthor.trim();
  const message = rawMessage.trim();

  if (!author && !message) {
    return {
      field: 'both',
      text: '작성자 이름과 한 줄 메시지를 모두 입력해 주세요.',
    };
  }
  if (!author) {
    return {
      field: 'author',
      text: '작성자 이름을 입력해 주세요.',
    };
  }
  if (!message) {
    return {
      field: 'message',
      text: '한 줄 메시지를 입력해 주세요.',
    };
  }
  if (author.length > MAX_AUTHOR_LENGTH) {
    return {
      field: 'author',
      text: `작성자 이름은 최대 ${MAX_AUTHOR_LENGTH}자까지 입력할 수 있어요.`,
    };
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return {
      field: 'message',
      text: `한 줄 메시지는 최대 ${MAX_MESSAGE_LENGTH}자까지 입력할 수 있어요.`,
    };
  }
  return null;
}
