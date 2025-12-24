// src/firebase.ts
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// 아래 설정값들을 본인의 Firebase 콘솔에서 복사해온 값으로 바꿔주세요.
const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  }

// 파이어베이스 앱 초기화
const app = initializeApp(firebaseConfig);

// DB(Firestore) 인스턴스를 내보냅니다. 다른 파일에서 import { db } from './firebase' 로 씁니다.
export const db = getFirestore(app);