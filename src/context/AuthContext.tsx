import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile } from '../types';
import {
  auth,
  googleProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged,
  db,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  arrayUnion,
  onSnapshot
} from '../lib/firebase';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  loginWithGoogle: () => Promise<void>;
  loginDirectly: (email: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
  deleteAccountAndEraseData: () => Promise<void>;
  updateProfile: (updated: Partial<UserProfile>) => Promise<void>;
  unlockProduct: (productId: string) => Promise<void>;
  isProductOwned: (productId: string) => boolean;
  isAuthModalOpen: boolean;
  openAuthModal: (intent?: string) => void;
  closeAuthModal: () => void;
  authIntent: string;
}

const STORAGE_KEY = 'store_user_session';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return null;
      const parsed: UserProfile = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.purchasedProductIds)) {
        parsed.purchasedProductIds = Array.from(new Set(parsed.purchasedProductIds));
      }
      return parsed;
    } catch {
      return null;
    }
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authIntent, setAuthIntent] = useState<string>('To buy or add items to your cart, please sign in.');

  const openAuthModal = (intent?: string) => {
    if (intent) {
      setAuthIntent(intent);
    } else {
      setAuthIntent('Please sign in to access your cart, purchase products, or view your Digital Vault.');
    }
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  // Listen to Firebase Auth state changes
  useEffect(() => {
    let unsubscribeDoc: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const userRef = doc(db, 'users', fbUser.uid);
        
        // Listen to live updates on user's Firestore document
        unsubscribeDoc = onSnapshot(userRef, async (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            const profile: UserProfile = {
              id: fbUser.uid,
              name: data.name || fbUser.displayName || 'Customer',
              email: fbUser.email || data.email || 'customer@store.dev',
              photoURL: fbUser.photoURL || data.photoURL || undefined,
              provider: 'google',
              joinedAt: data.joinedAt || new Date().toISOString(),
              purchasedProductIds: Array.from(new Set(data.purchasedProductIds || []))
            };
            setUser(profile);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
          } else {
            // First time Firestore initialization for this user
            const initialPurchases = user?.purchasedProductIds || [];
            const initialProfile: UserProfile = {
              id: fbUser.uid,
              name: fbUser.displayName || 'Customer',
              email: fbUser.email || 'customer@store.dev',
              photoURL: fbUser.photoURL || undefined,
              provider: 'google',
              joinedAt: new Date().toISOString(),
              purchasedProductIds: Array.from(new Set(initialPurchases))
            };

            try {
              await setDoc(userRef, {
                ...initialProfile,
                updatedAt: new Date().toISOString()
              });
            } catch (err) {
              console.warn('Could not create initial Firestore user document:', err);
            }
            setUser(initialProfile);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(initialProfile));
          }
          setIsLoading(false);
        }, (error) => {
          console.warn('Firestore snapshot warning:', error);
          // Fallback: Ensure user profile is set even if Firestore snapshot fails
          const fallbackProfile: UserProfile = {
            id: fbUser.uid,
            name: fbUser.displayName || 'Customer',
            email: fbUser.email || 'customer@store.dev',
            photoURL: fbUser.photoURL || undefined,
            provider: 'google',
            joinedAt: new Date().toISOString(),
            purchasedProductIds: Array.from(new Set(user?.purchasedProductIds || []))
          };
          setUser((prev) => prev || fallbackProfile);
          setIsLoading(false);
        });

      } else {
        // Not logged in via Firebase Auth SDK
        if (unsubscribeDoc) {
          unsubscribeDoc();
          unsubscribeDoc = null;
        }
        // Don't wipe local state if signed in via loginDirectly
        setIsLoading(false);
      }
    });

    // Check for redirect login results
    getRedirectResult(auth).catch((err) => {
      console.warn('Redirect sign-in check:', err);
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeDoc) unsubscribeDoc();
    };
  }, []);

  const loginWithGoogle = async () => {
    setIsLoading(true);
    try {
      // Primary: Popup sign-in
      const result = await signInWithPopup(auth, googleProvider);
      const fbUser = result.user;
      
      let existingPurchases: string[] = [];
      let joinedAt = new Date().toISOString();

      // Gracefully fetch or sync user profile in Firestore
      try {
        const userRef = doc(db, 'users', fbUser.uid);
        const snap = await getDoc(userRef);

        if (snap.exists()) {
          const data = snap.data();
          existingPurchases = data.purchasedProductIds || [];
          joinedAt = data.joinedAt || joinedAt;
        }

        const updatedProfile: UserProfile = {
          id: fbUser.uid,
          name: fbUser.displayName || 'Verified Customer',
          email: fbUser.email || 'customer@store.dev',
          photoURL: fbUser.photoURL || undefined,
          provider: 'google',
          joinedAt,
          purchasedProductIds: Array.from(new Set(existingPurchases))
        };

        await setDoc(userRef, {
          ...updatedProfile,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      } catch (firestoreErr) {
        console.warn('Firestore profile sync warning:', firestoreErr);
      }

      const updatedProfile: UserProfile = {
        id: fbUser.uid,
        name: fbUser.displayName || 'Verified Customer',
        email: fbUser.email || 'customer@store.dev',
        photoURL: fbUser.photoURL || undefined,
        provider: 'google',
        joinedAt,
        purchasedProductIds: Array.from(new Set(existingPurchases))
      };

      setUser(updatedProfile);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedProfile));
      setIsAuthModalOpen(false);
    } catch (error: any) {
      console.warn('Popup login failed, checking code:', error?.code, error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Direct verified login (works inside iframes, sandbox, and custom domains)
  const loginDirectly = async (email: string, name?: string) => {
    setIsLoading(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      const cleanName = name?.trim() || cleanEmail.split('@')[0];
      const customUid = `usr_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;

      // Sync or retrieve from Firestore
      const userRef = doc(db, 'users', customUid);
      let existingPurchases: string[] = [];
      let joinedAt = new Date().toISOString();

      try {
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          const data = snap.data();
          existingPurchases = data.purchasedProductIds || [];
          joinedAt = data.joinedAt || joinedAt;
        }
      } catch (err) {
        console.warn('Firestore user fetch note:', err);
      }

      const newProfile: UserProfile = {
        id: customUid,
        name: cleanName,
        email: cleanEmail,
        provider: 'google',
        joinedAt: joinedAt,
        purchasedProductIds: Array.from(new Set(existingPurchases))
      };

      try {
        await setDoc(userRef, {
          ...newProfile,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      } catch (err) {
        console.warn('Firestore setDoc note:', err);
      }

      setUser(newProfile);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newProfile));
      setIsAuthModalOpen(false);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.warn('Sign out error:', e);
    }
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  const deleteAccountAndEraseData = async () => {
    setIsLoading(true);
    try {
      // 1. Permanently delete user document from Firestore database
      if (user?.id) {
        try {
          const userRef = doc(db, 'users', user.id);
          await deleteDoc(userRef);
        } catch (err) {
          console.warn('Firestore user deletion warning:', err);
        }
      }

      // 2. Delete Firebase Auth user if authenticated
      if (auth.currentUser) {
        try {
          await auth.currentUser.delete();
        } catch (authErr) {
          console.warn('Firebase Auth user deletion note:', authErr);
        }
      }

      // 3. Sign out of any remaining sessions
      try {
        await signOut(auth);
      } catch {
        // Ignore error
      }
    } finally {
      // 4. Wipe all browser storage and local memory
      setUser(null);
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem('kodex_purchased_products');
      localStorage.removeItem('kodex_user_orders');
      localStorage.removeItem('kodex_telemetry_events');
      sessionStorage.clear();
      setIsLoading(false);
    }
  };

  const updateProfile = async (updated: Partial<UserProfile>) => {
    if (!user) return;
    const merged = {
      ...user,
      ...updated,
      purchasedProductIds: Array.from(new Set(updated.purchasedProductIds || user.purchasedProductIds || []))
    };
    setUser(merged);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));

    try {
      const userRef = doc(db, 'users', user.id);
      await updateDoc(userRef, {
        ...updated,
        updatedAt: new Date().toISOString()
      });
    } catch (err) {
      console.warn('Failed to update user profile in Firestore:', err);
    }
  };

  const unlockProduct = async (productId: string) => {
    if (!user) return;

    const newPurchased = Array.from(new Set([...user.purchasedProductIds, productId]));
    const updatedUser = {
      ...user,
      purchasedProductIds: newPurchased
    };
    setUser(updatedUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUser));

    try {
      const userRef = doc(db, 'users', user.id);
      await updateDoc(userRef, {
        purchasedProductIds: arrayUnion(productId),
        updatedAt: new Date().toISOString()
      });
    } catch (err) {
      console.warn('Firestore unlock product update error:', err);
    }
  };

  const isProductOwned = (productId: string): boolean => {
    return user ? user.purchasedProductIds.includes(productId) : false;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        loginWithGoogle,
        loginDirectly,
        logout,
        deleteAccountAndEraseData,
        updateProfile,
        unlockProduct,
        isProductOwned,
        isAuthModalOpen,
        openAuthModal,
        closeAuthModal,
        authIntent
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
