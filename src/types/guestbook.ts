export interface GuestbookEntry {
  id: string;
  author: string;
  message: string;
  /** Formatted timestamp string, e.g. "2026-12-06 15:30" */
  createdAt: string;
}

export interface GuestbookValidationError {
  field: 'author' | 'message' | 'both';
  text: string;
}
