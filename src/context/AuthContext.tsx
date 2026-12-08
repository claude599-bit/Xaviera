import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  User,
} from 'firebase/auth';
import {
  collection,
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
import { BOOTSTRAP_ADMIN_EMAIL } from '../lib/constants';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { makeSafeFirestoreId } from '../lib/firestorePublic';
import { StaffInvite, StaffUser } from '../types/hotel';

interface AuthContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  staffProfile: StaffUser | null;
  authError: string | null;
  isAuthorizedStaff: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshStaffProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function resolveOrBootstrapStaffProfile(user: User): Promise<StaffUser | null> {
  if (!user.email || !user.emailVerified) {
    return null;
  }

  const userRef = doc(db, 'users', user.uid);
  try {
    const existingSnap = await getDoc(userRef);
    if (existingSnap.exists()) {
      const profile = existingSnap.data() as StaffUser;
      return profile.active ? profile : null;
    }

    // 1. Cas Administrateur initial désigné
    if (user.email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()) {
      const adminProfile: StaffUser = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || 'Administrateur Xaviera Hôtel',
        role: 'super_admin',
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(userRef, adminProfile);
      await setDoc(doc(db, 'activityLogs', makeSafeFirestoreId('log')), {
        actorUid: user.uid,
        actorEmail: user.email,
        actorRole: 'super_admin',
        action: 'admin_bootstrap',
        targetCollection: 'users',
        targetId: user.uid,
        summary: 'Initialisation du compte Super Administrateur principal.',
        createdAt: serverTimestamp(),
      });
      return adminProfile;
    }

    // 2. Cas Personnel invité via staffInvites
    const inviteQuery = query(
      collection(db, 'staffInvites'),
      where('email', '==', user.email.toLowerCase()),
      limit(5)
    );
    const inviteSnap = await getDocs(inviteQuery);
    const activeInviteDoc = inviteSnap.docs.find((d) => (d.data() as StaffInvite).active === true);
    if (!activeInviteDoc) {
      return null;
    }

    const invite = activeInviteDoc.data() as StaffInvite;
    const claimedProfile: StaffUser = {
      uid: user.uid,
      email: user.email.toLowerCase(),
      displayName: user.displayName || invite.displayName,
      role: invite.role,
      active: true,
      inviteId: activeInviteDoc.id,
      invitedBy: invite.createdBy,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(userRef, claimedProfile);
    await updateDoc(doc(db, 'staffInvites', activeInviteDoc.id), {
      claimedByUid: user.uid,
      active: false,
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'activityLogs', makeSafeFirestoreId('log')), {
      actorUid: user.uid,
      actorEmail: user.email,
      actorRole: invite.role,
      action: 'staff_invite_claimed',
      targetCollection: 'users',
      targetId: user.uid,
      summary: `Activation du compte personnel (${invite.role}) suite à invitation.`,
      createdAt: serverTimestamp(),
    });
    return claimedProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [staffProfile, setStaffProfile] = useState<StaffUser | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadProfile = useCallback(async (user: User | null) => {
    if (!user) {
      setStaffProfile(null);
      return;
    }
    try {
      setAuthError(null);
      const profile = await resolveOrBootstrapStaffProfile(user);
      setStaffProfile(profile);
      if (!profile) {
        setAuthError(
          "Ce compte Google n'est pas autorisé ou n'a pas d'invitation active pour le back-office de Xaviera Hôtel."
        );
      }
    } catch (err) {
      setStaffProfile(null);
      setAuthError(
        err instanceof Error ? err.message : 'Erreur lors de la vérification des droits.'
      );
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      await loadProfile(user);
      setAuthReady(true);
    });
    return unsubscribe;
  }, [loadProfile]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      const result = await signInWithPopup(auth, provider);
      await loadProfile(result.user);
    } catch (error) {
      setAuthError(
        error instanceof Error
          ? error.message
          : 'Connexion interrompue ou refusée.'
      );
    }
  }, [loadProfile]);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
    setStaffProfile(null);
    setAuthError(null);
  }, []);

  const refreshStaffProfile = useCallback(async () => {
    await loadProfile(firebaseUser);
  }, [firebaseUser, loadProfile]);

  return (
    <AuthContext.Provider
      value={{
        authReady,
        firebaseUser,
        staffProfile,
        authError,
        isAuthorizedStaff: Boolean(staffProfile && staffProfile.active),
        signInWithGoogle,
        signOut,
        refreshStaffProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
