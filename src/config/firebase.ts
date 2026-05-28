import fs from 'node:fs';
import path from 'node:path';
import admin from 'firebase-admin';
import { env } from './env.ts';

function readServiceAccount(): admin.ServiceAccount | null {
  const candidates = [
    path.resolve(process.cwd(), env.firebaseServiceAccountPath),
    path.resolve(process.cwd(), 'firebase-service-account.json'),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return JSON.parse(fs.readFileSync(candidate, 'utf8')) as admin.ServiceAccount;
    }
  }

  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON) as admin.ServiceAccount;
  }

  return null;
}

const credential = readServiceAccount();
const app = admin.apps.length
  ? admin.app()
  : admin.initializeApp(
      credential
        ? {
            credential: admin.credential.cert(credential),
            projectId: env.firebaseProjectId,
          }
        : {
            projectId: env.firebaseProjectId,
          }
    );

export const db = admin.firestore(app);
export { admin };
