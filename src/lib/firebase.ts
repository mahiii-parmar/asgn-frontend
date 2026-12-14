"use client";

import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import {
  getMessaging,
  getToken,
  isSupported,
  onMessage,
  type MessagePayload,
  type Messaging,
} from "firebase/messaging";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim() || "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim() || "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() || "",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim() || "",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID?.trim() || "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID?.trim() || "",
};

const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY?.trim() || "";

export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.projectId &&
      firebaseConfig.messagingSenderId &&
      firebaseConfig.appId &&
      vapidKey,
  );
}

function getFirebaseApp(): FirebaseApp | null {
  if (!isFirebaseConfigured() || typeof window === "undefined") return null;
  return getApps().length ? getApp() : initializeApp(firebaseConfig);
}

async function getFirebaseMessaging(): Promise<Messaging | null> {
  const app = getFirebaseApp();
  if (!app) return null;
  const supported = await isSupported().catch(() => false);
  if (!supported) return null;
  return getMessaging(app);
}

/**
 * Requests browser notification permission (if needed), registers the service
 * worker at `/firebase-messaging-sw.js`, and returns the generated FCM token.
 */
export async function requestFcmToken(): Promise<{
  token: string | null;
  error?: string;
}> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return { token: null, error: "Browser notifications are not supported here." };
  }
  if (!isFirebaseConfigured()) {
    return {
      token: null,
      error:
        "Firebase Web App env vars (NEXT_PUBLIC_FIREBASE_API_KEY, MESSAGING_SENDER_ID, APP_ID, VAPID_KEY) are not configured in frontend/.env.local.",
    };
  }

  const permission =
    Notification.permission === "granted"
      ? "granted"
      : await Notification.requestPermission();
  if (permission !== "granted") {
    return { token: null, error: "Notification permission was denied." };
  }

  const messaging = await getFirebaseMessaging();
  if (!messaging) {
    return { token: null, error: "Firebase Messaging is not supported in this browser." };
  }

  const registration =
    "serviceWorker" in navigator
      ? await navigator.serviceWorker.register("/firebase-messaging-sw.js")
      : undefined;

  const token = await getToken(messaging, {
    vapidKey,
    ...(registration ? { serviceWorkerRegistration: registration } : {}),
  });

  if (!token) {
    return { token: null, error: "Could not obtain an FCM registration token." };
  }
  return { token };
}

/**
 * Silently retrieves an FCM token when permission is already granted (e.g. on login).
 */
export async function getExistingFcmToken(): Promise<string | undefined> {
  if (
    typeof window === "undefined" ||
    !("Notification" in window) ||
    Notification.permission !== "granted" ||
    !isFirebaseConfigured()
  ) {
    return undefined;
  }
  const { token } = await requestFcmToken().catch(() => ({ token: null }));
  return token ?? undefined;
}

/**
 * Subscribes to foreground FCM messages while the app tab is active.
 */
export async function subscribeForegroundMessages(
  handler: (payload: MessagePayload) => void,
): Promise<() => void> {
  const messaging = await getFirebaseMessaging();
  if (!messaging) return () => {};
  return onMessage(messaging, handler);
}
