import { useState, useEffect } from 'react';
import { db } from '../config/firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { User, Connection, Investment } from '@/types';

export function useUserConnections(userId: string) {
  const [connections, setConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;

    const connectionsRef = collection(db, 'connections');
    const q = query(
      connectionsRef,
      where('userId', '==', userId),
      where('status', '==', 'accepted')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const connectionsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Connection[];
      setConnections(connectionsData);
      setLoading(false);
    });

    return unsubscribe;
  }, [userId]);

  return { connections, loading };
}