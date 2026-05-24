import { 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  orderBy, 
  serverTimestamp,
  doc,
  deleteDoc
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { ResumeData } from '../types';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path
  };
  // Log detailed error internally, but do not leak sensitive details in the thrown error
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error("A database error occurred.");
}

export const saveResume = async (userId: string, data: ResumeData) => {
  const path = 'resumes';
  try {
    const docRef = await addDoc(collection(db, path), {
      ...data,
      userId,
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const getUserResumes = async (userId: string) => {
  const path = 'resumes';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as ResumeData[];
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
};

export const deleteResume = async (id: string) => {
  const path = `resumes/${id}`;
  try {
    await deleteDoc(doc(db, 'resumes', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
};
