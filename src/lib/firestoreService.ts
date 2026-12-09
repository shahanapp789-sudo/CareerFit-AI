import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebase';
import { BLUEPRINT_LIMITS, sanitizeAnalysisPayload, sanitizeCoverLetterPayload } from './validation';
import type {
  AnalysisRecord,
  CoverLetterRecord,
  CoverLetterResult,
  CoverLetterTone,
  ResumeAnalysisResult,
  UserProfileRecord,
} from '../types/career';

export async function ensureUserProfile(user: User): Promise<UserProfileRecord | null> {
  if (!user.uid || !user.emailVerified) return null;
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfileRecord;
    }

    const displayName = (user.displayName || user.email?.split('@')[0] || 'Candidate')
      .trim()
      .slice(0, BLUEPRINT_LIMITS.DISPLAY_NAME_MAX);
    const email = (user.email || 'user@example.com').trim().slice(0, BLUEPRINT_LIMITS.EMAIL_MAX);
    const photoURL = user.photoURL ? user.photoURL.slice(0, BLUEPRINT_LIMITS.PHOTO_URL_MAX) : '';

    const payload: Record<string, unknown> = {
      uid: user.uid,
      displayName,
      email,
      ...(photoURL ? { photoURL } : {}),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(ref, payload);
    return {
      uid: user.uid,
      displayName,
      email,
      ...(photoURL ? { photoURL } : {}),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserTargetRole(user: User, targetRole: string): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    await updateDoc(ref, {
      targetRole: targetRole.trim().slice(0, BLUEPRINT_LIMITS.TARGET_ROLE_MAX),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveAnalysisRecord(
  uid: string,
  result: ResumeAnalysisResult,
  resumeFileName: string,
  resumeText: string,
  jobDescription: string,
): Promise<AnalysisRecord> {
  const path = 'analyses';
  const payload = sanitizeAnalysisPayload(uid, result, resumeFileName, resumeText, jobDescription);
  try {
    const docRef = await addDoc(collection(db, path), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return {
      id: docRef.id,
      ...payload,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchUserAnalyses(uid: string): Promise<AnalysisRecord[]> {
  const path = 'analyses';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(50));
    const snapshot = await getDocs(q);
    const records: AnalysisRecord[] = snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...(docSnap.data() as Omit<AnalysisRecord, 'id'>),
    }));
    return records.sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteAnalysisRecord(analysisId: string): Promise<void> {
  const path = `analyses/${analysisId}`;
  try {
    await deleteDoc(doc(db, 'analyses', analysisId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveCoverLetterRecord(
  uid: string,
  result: CoverLetterResult,
  meta: {
    analysisId?: string;
    jobTitle: string;
    companyName: string;
    tone: CoverLetterTone;
  },
): Promise<CoverLetterRecord> {
  const path = 'coverLetters';
  const payload = sanitizeCoverLetterPayload(uid, result, meta);
  try {
    const docRef = await addDoc(collection(db, path), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return {
      id: docRef.id,
      ...payload,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchUserCoverLetters(uid: string): Promise<CoverLetterRecord[]> {
  const path = 'coverLetters';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(50));
    const snapshot = await getDocs(q);
    const records: CoverLetterRecord[] = snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...(docSnap.data() as Omit<CoverLetterRecord, 'id'>),
    }));
    return records.sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteCoverLetterRecord(coverLetterId: string): Promise<void> {
  const path = `coverLetters/${coverLetterId}`;
  try {
    await deleteDoc(doc(db, 'coverLetters', coverLetterId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
