/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FIREBASE_API_KEY: string;
  readonly VITE_FIREBASE_PROJECT_ID: string;
  readonly VITE_FIREBASE_APP_ID: string;
  readonly VITE_FIREBASE_AUTH_DOMAIN: string;
  readonly VITE_FIREBASE_FIRESTORE_DATABASE_ID: string;
  readonly VITE_FIREBASE_STORAGE_BUCKET: string;
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID: string;
  readonly VITE_FIREBASE_OAUTH_CLIENT_ID: string;
  readonly VITE_UPI_VPA: string;
  readonly VITE_UPI_NAME: string;
  readonly VITE_MASTER_DOCUMENT_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
