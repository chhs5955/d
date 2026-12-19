import { getAnalytics, isSupported } from 'firebase/analytics';
import { initializeApp } from 'firebase/app';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyAVyStiOqxLe3oMlbEkUo4DtECXtgoUC0Y',
  authDomain: 'test-project-79ca1.firebaseapp.com',
  projectId: 'test-project-79ca1',
  storageBucket: 'test-project-79ca1.firebasestorage.app',
  messagingSenderId: '495397055763',
  appId: '1:495397055763:web:ebec5995f64e4cfc707ee6',
  measurementId: 'G-YTZS5ED7S4',
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// Initialize Analytics only in supported browser environments.
if (typeof window !== 'undefined') {
  isSupported()
    .then((supported) => {
      if (supported) {
        getAnalytics(app);
      }
    })
    .catch(() => {
      // Ignore analytics initialization errors in restricted iframes/browsers.
    });
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function buildFirestoreErrorInfo(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  return {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      providerInfo: [],
    },
    operationType,
    path,
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo = buildFirestoreErrorInfo(error, operationType, path);
  const serialized = JSON.stringify(errInfo);
  console.error('Firestore Error: ', serialized);
  throw new Error(serialized);
}

export function getFriendlyFirestoreErrorMessage(
  error: unknown,
  action: 'load' | 'create' | 'delete'
): string {
  const rawMessage = error instanceof Error ? error.message : String(error);
  const isPermissionDenied =
    rawMessage.includes('permission-denied') ||
    rawMessage.includes('Missing or insufficient permissions');
  const isOffline =
    rawMessage.includes('the client is offline') ||
    rawMessage.includes('unavailable');

  if (isPermissionDenied) {
    return 'Firestore 접근 권한이 없습니다. Firebase 콘솔의 보안 규칙(Rules)에서 guestbook 컬렉션의 읽기·쓰기를 허용해 주세요.';
  }
  if (isOffline) {
    return 'Firestore에 연결할 수 없습니다. 네트워크 상태와 Firebase 설정을 확인해 주세요.';
  }

  if (action === 'create') {
    return '메시지를 등록하는 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.';
  }
  if (action === 'delete') {
    return '메시지를 삭제하는 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.';
  }
  return '방명록 목록을 불러오는 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.';
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

if (typeof window !== 'undefined') {
  void testConnection();
}
