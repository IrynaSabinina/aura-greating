
import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  setDoc, 
  addDoc,
  doc, 
  getDocs, 
  query, 
  orderBy, 
  limit 
} from 'firebase/firestore';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged, 
  User 
} from 'firebase/auth';
import { GreetingData } from '../types';

const firebaseConfig = {
  apiKey: "AIzaSyCmF0JiCUnZg_WFhfYOejzpOc90ACv1RI8",
  authDomain: "functions-tests-5ba2b.firebaseapp.com",
  databaseURL: "https://functions-tests-5ba2b-default-rtdb.firebaseio.com",
  projectId: "functions-tests-5ba2b",
  storageBucket: "functions-tests-5ba2b.appspot.com",
  messagingSenderId: "453125847842",
  appId: "1:453125847842:web:48db0862f662e4dddf437b",
  measurementId: "G-Z2LL4SWW1N"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

export { auth };

export const signUpEmailPassword = async (email: string, pass: string) => {
  try {
    const result = await createUserWithEmailAndPassword(auth, email, pass);
    return result.user;
  } catch (error) {
    console.error("Error signing up:", error);
    throw error;
  }
};

export const signInEmailPassword = async (email: string, pass: string) => {
  try {
    const result = await signInWithEmailAndPassword(auth, email, pass);
    return result.user;
  } catch (error) {
    console.error("Error signing in:", error);
    throw error;
  }
};

export const signOutUser = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Error signing out:", error);
    throw error;
  }
};

export const onAuthChange = (callback: (user: User | null) => void) => {
  return onAuthStateChanged(auth, callback);
};

/**
 * Saves user metadata to the main document and the greeting to a subcollection.
 */
export const saveGreetingToFirestore = async (data: GreetingData, userEmail?: string) => {
  if (!db) throw new Error("Firestore not initialized");
  if (!data.userId) throw new Error("User ID is required");

  try {
    // 1. Save/Update general user info in the document named after userId
    const userDocRef = doc(db, "greetings", data.userId);
    await setDoc(userDocRef, {
      userId: data.userId,
      email: userEmail || "unknown",
      lastInteraction: Date.now(),
      status: "active"
    }, { merge: true });

    // 2. Save the specific greeting data into a subcollection called 'history'
    const historyCollectionRef = collection(db, "greetings", data.userId, "history");
    const docRef = await addDoc(historyCollectionRef, data);
    
    return docRef;
  } catch (e) {
    console.error("Error saving hierarchical data: ", e);
    throw e;
  }
};

/**
 * Fetches recent greetings specifically for the given user.
 */
export const getRecentGreetings = async (userId: string) => {
  if (!db || !userId) return [];
  try {
    const historyRef = collection(db, "greetings", userId, "history");
    const q = query(historyRef, orderBy("timestamp", "desc"), limit(5));
    const querySnapshot = await getDocs(q);
    
    const results: any[] = [];
    querySnapshot.forEach((doc) => {
      results.push({ id: doc.id, ...doc.data() });
    });
    return results;
  } catch (e) {
    console.error("Error fetching user history: ", e);
    return [];
  }
};
