import { 
  collection, 
  getDocs, 
  getDoc, 
  doc, 
  query, 
  where,
  updateDoc,
  onSnapshot 
} from 'firebase/firestore';
import { db } from './firebase';

export const userService = {
  // Subscribe to all verified local guides
  subscribeVerifiedGuides: (callback, errorCallback) => {
    const q = query(
      collection(db, 'users'),
      where('role', '==', 'guide')
    );

    return onSnapshot(q, (snapshot) => {
      const guides = snapshot.docs.map(doc => ({
        uid: doc.id,
        ...doc.data()
      }));
      callback(guides);
    }, errorCallback);
  },

  // Subscribe to all guides for admin management
  subscribeAllGuidesForAdmin: (callback, errorCallback) => {
    const q = query(collection(db, 'users'));
    return onSnapshot(q, (snapshot) => {
      const allUsers = snapshot.docs.map(d => ({ uid: d.id, ...d.data() }));
      const guidesOnly = allUsers.filter(u => u.role === 'guide' || u.isGuide || u.userType === 'guide');
      callback(guidesOnly);
    }, errorCallback);
  },

  // Update a host's section allotment: 'top', 'featured', or 'standard'
  updateHostTier: async (uid, hostTier) => {
    if (!uid) return;
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      hostTier: hostTier, // 'top' | 'featured' | 'standard'
      updatedAt: Date.now()
    });
  },

  // Toggle KYC verification status
  toggleHostVerification: async (uid, verified) => {
    if (!uid) return;
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      verified: Boolean(verified),
      updatedAt: Date.now()
    });
  },

  // Get a single guide's public profile by UID or email
  getGuideById: async (uid) => {
    if (!uid) return null;
    try {
      const docRef = doc(db, 'users', uid);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        return { uid: snap.id, ...snap.data() };
      }
    } catch (e) {
      console.warn("Direct doc lookup error:", e);
    }

    try {
      const q = query(collection(db, 'users'), where('email', '==', uid));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const d = snap.docs[0];
        return { uid: d.id, ...d.data() };
      }
    } catch (e) {
      console.warn("User lookup by email query error:", e);
    }

    return null;
  }
};
