// Signing in (Firebase Authentication). Only useAccount.js loads this, and only for someone who signs in.
// The mails are sent by our server (calls.js), not by Firebase.
import { initializeApp } from '@firebase/app';
import { createUserWithEmailAndPassword, getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithEmailAndPassword, signInWithPopup, signOut } from '@firebase/auth';

// All of these are public.
const CONFIG = {
  apiKey: 'AIzaSyD2UxhrjR5VwJR--iZogCJ7ck1y5d1I1sA',
  authDomain: 'rstats-7adeb.firebaseapp.com',
  projectId: 'rstats-7adeb',
  appId: '1:838514632550:web:817cd973e6f46685264aa7',
};

// The name of the person is neither kept nor shown.
const person = (user) => (user ? { email: user.email, verified: user.emailVerified } : null);

/** `onUser({ email, verified } | null)`: at the start, and whenever someone signs in or out. */
export function createAuth(onUser) {
  const auth = getAuth(initializeApp(CONFIG));
  onAuthStateChanged(auth, (user) => onUser(person(user)));
  return {
    google: () => signInWithPopup(auth, new GoogleAuthProvider()),
    signIn: (email, password) => signInWithEmailAndPassword(auth, email, password),
    register: (email, password) => createUserWithEmailAndPassword(auth, email, password),
    /** Asks Firebase whether the address is confirmed by now; the proof says so, too, from then on. */
    async check() {
      await auth.currentUser.reload();
      if (auth.currentUser.emailVerified) await auth.currentUser.getIdToken(true);
      return person(auth.currentUser);
    },
    token: async (fresh = false) => (await auth.currentUser?.getIdToken(fresh)) ?? '',
    signOut: () => signOut(auth),
  };
}
