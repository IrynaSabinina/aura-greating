
export interface GreetingData {
  name: string;
  message: string;
  aura: string[];
  timestamp: number;
  userId?: string; // Optional: to link greeting to a specific user
}

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}
