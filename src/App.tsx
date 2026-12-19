import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, NotebookPen } from 'lucide-react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  type Timestamp,
} from 'firebase/firestore';
import { GuestbookCard } from './components/GuestbookCard';
import { GuestbookForm } from './components/GuestbookForm';
import {
  OperationType,
  buildFirestoreErrorInfo,
  db,
  getFriendlyFirestoreErrorMessage,
} from './firebase';
import type { GuestbookEntry } from './types/guestbook';
import { formatTimestamp } from './utils/guestbook';

const MASCOT_IMAGE_URL = '/src/assets/images/guestbook_mascot_charm_1797643567490.jpg';
const COLLECTION_NAME = 'guestbook';
const MAX_VISIBLE_ENTRIES = 100;

function extractFormattedDate(
  data: Record<string, unknown>
): string {
  const ts = data.createdAtTimestamp as Timestamp | undefined;
  if (ts && typeof ts.toDate === 'function') {
    return formatTimestamp(ts.toDate());
  }
  if (typeof data.createdAt === 'string' && data.createdAt.trim()) {
    return data.createdAt;
  }
  return formatTimestamp(new Date());
}

export default function App() {
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [newestId, setNewestId] = useState<string | null>(null);
  const [imageError, setImageError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    setIsLoading(true);
    setLoadError(null);

    const guestbookQuery = query(
      collection(db, COLLECTION_NAME),
      orderBy('createdAtTimestamp', 'desc'),
      limit(MAX_VISIBLE_ENTRIES)
    );

    const unsubscribe = onSnapshot(
      guestbookQuery,
      (snapshot) => {
        const loaded: GuestbookEntry[] = snapshot.docs.map((snapshotDoc) => {
          const data = snapshotDoc.data({ serverTimestamps: 'estimate' });
          return {
            id: snapshotDoc.id,
            author: typeof data.author === 'string' ? data.author : '익명',
            message: typeof data.message === 'string' ? data.message : '',
            createdAt: extractFormattedDate(data),
          };
        });
        setEntries(loaded);
        setIsLoading(false);
        setLoadError(null);
      },
      (error) => {
        const info = buildFirestoreErrorInfo(
          error,
          OperationType.LIST,
          COLLECTION_NAME
        );
        console.error('Firestore Error: ', JSON.stringify(info));
        setLoadError(getFriendlyFirestoreErrorMessage(error, 'load'));
        setIsLoading(false);
      }
    );

    return unsubscribe;
  }, [retryCount]);

  const handleAddEntry = useCallback(async (author: string, message: string) => {
    setDeleteError(null);
    const createdAt = formatTimestamp(new Date());
    try {
      const docRef = await addDoc(collection(db, COLLECTION_NAME), {
        author,
        message,
        createdAt,
        createdAtTimestamp: serverTimestamp(),
      });
      setNewestId(docRef.id);
    } catch (error) {
      const info = buildFirestoreErrorInfo(
        error,
        OperationType.CREATE,
        COLLECTION_NAME
      );
      console.error('Firestore Error: ', JSON.stringify(info));
      throw new Error(getFriendlyFirestoreErrorMessage(error, 'create'));
    }
  }, []);

  const handleDeleteEntry = useCallback(
    async (id: string) => {
      if (deletingId) return;
      setDeletingId(id);
      setDeleteError(null);
      try {
        await deleteDoc(doc(db, COLLECTION_NAME, id));
        if (newestId === id) {
          setNewestId(null);
        }
      } catch (error) {
        const info = buildFirestoreErrorInfo(
          error,
          OperationType.DELETE,
          `${COLLECTION_NAME}/${id}`
        );
        console.error('Firestore Error: ', JSON.stringify(info));
        setDeleteError(getFriendlyFirestoreErrorMessage(error, 'delete'));
      } finally {
        setDeletingId(null);
      }
    },
    [deletingId, newestId]
  );

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col">
      <header className="border-b border-hairline/80">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <a
            href="#top"
            className="text-[15px] font-bold tracking-tight text-ink whitespace-nowrap shrink-0"
          >
            감자도리 방명록
          </a>
          <span className="text-[13px] text-stone-muted whitespace-nowrap shrink-0 tabular-nums">
            {isLoading ? '불러오는 중...' : `총 ${entries.length}개의 인사`}
          </span>
        </div>
      </header>

      <main
        id="top"
        className="flex-1 w-full max-w-5xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-10 sm:space-y-12"
      >
        <section className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-6 sm:gap-10">
          <div className="space-y-3 max-w-xl">
            <h1 className="font-display text-[clamp(2rem,4vw,2.75rem)] font-extrabold leading-[1.15] tracking-tight text-ink text-balance">
              피카츄 방명록
            </h1>
            <p className="text-[15px] sm:text-base leading-relaxed text-stone-muted">
              잠깐 들른 기념으로 짧은 한 줄 인사를 남겨 주세요. 로그인 없이 바로
              적으면 아래 목록 맨 위에 카드로 추가됩니다.
            </p>
          </div>

          <div className="shrink-0 w-24 h-24 sm:w-32 sm:h-32 rounded-2xl overflow-hidden bg-mustard-soft border border-hairline/80 flex items-center justify-center">
            {!imageError ? (
              <img
                src={MASCOT_IMAGE_URL}
                alt="메모 카드와 연필 옆에 앉아 웃고 있는 감자도리 일러스트"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="w-full h-full object-cover scale-110"
              />
            ) : (
              <NotebookPen
                className="w-9 h-9 text-[#9C7600]"
                aria-hidden="true"
              />
            )}
          </div>
        </section>

        <GuestbookForm onAddEntry={handleAddEntry} />

        <section aria-labelledby="guestbook-list-heading" className="space-y-5">
          <div className="flex items-baseline justify-between gap-4 border-b border-hairline pb-3">
            <h2
              id="guestbook-list-heading"
              className="text-lg font-bold tracking-tight text-ink"
            >
              남겨진 메시지
            </h2>
            <span className="text-[13px] text-stone-muted whitespace-nowrap tabular-nums">
              최신순 · {entries.length}개
            </span>
          </div>

          {deleteError && (
            <div
              role="alert"
              className="flex items-center gap-2 text-sm font-medium text-[#B43B0B] bg-[#FAF1EC] border border-[#EBCDBE] rounded-xl px-4 py-3"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{deleteError}</span>
            </div>
          )}

          {loadError ? (
            <div
              role="alert"
              className="py-12 px-6 text-center bg-white border border-[#EBCDBE] rounded-2xl space-y-4"
            >
              <div className="flex flex-col items-center gap-2">
                <AlertCircle
                  className="w-6 h-6 text-[#B43B0B]"
                  aria-hidden="true"
                />
                <p className="text-[15px] font-medium text-ink max-w-lg leading-relaxed">
                  {loadError}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRetryCount((prev) => prev + 1)}
                className="inline-flex items-center justify-center min-h-[40px] px-5 py-2 text-sm font-semibold text-ink bg-mustard hover:bg-mustard-hover rounded-xl transition-colors cursor-pointer"
              >
                다시 시도
              </button>
            </div>
          ) : isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {[0, 1, 2].map((index) => (
                <div
                  key={index}
                  aria-hidden="true"
                  className="bg-white border border-hairline rounded-2xl p-6 space-y-5 animate-pulse"
                >
                  <div className="space-y-2.5">
                    <div className="h-4 bg-[#EFECE5] rounded w-5/6" />
                    <div className="h-4 bg-[#EFECE5] rounded w-2/3" />
                  </div>
                  <div className="pt-4 border-t border-[#EFECE5] flex items-center gap-2">
                    <div className="h-3 bg-[#EFECE5] rounded w-16" />
                    <div className="h-3 bg-[#EFECE5] rounded w-24" />
                  </div>
                </div>
              ))}
            </div>
          ) : entries.length === 0 ? (
            <div className="py-16 px-6 text-center bg-white/60 border border-dashed border-[#D8D3C8] rounded-2xl">
              <p className="text-[15px] font-medium text-ink">
                아직 남겨진 방명록이 없어요.
              </p>
              <p className="mt-1.5 text-sm text-stone-muted">
                위의 입력칸에 이름과 한 줄 메시지를 적어 첫 번째 인사를 남겨 보세요.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {entries.map((entry) => (
                <GuestbookCard
                  key={entry.id}
                  entry={entry}
                  isNewest={entry.id === newestId}
                  isDeleting={deletingId === entry.id}
                  onDelete={handleDeleteEntry}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-hairline/80 mt-auto">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[13px] text-stone-muted">
          <span>감자도리 방명록</span>
          <span>작성된 메시지는 Firebase Firestore에 실시간으로 저장됩니다.</span>
        </div>
      </footer>
    </div>
  );
}
