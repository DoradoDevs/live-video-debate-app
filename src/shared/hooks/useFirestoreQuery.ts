import { useState, useEffect, useRef } from 'react';
import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

interface UseFirestoreQueryResult<T> {
  data: T[];
  loading: boolean;
  error: string | null;
}

export function useFirestoreQuery<T>(
  queryFn: () => FirebaseFirestoreTypes.Query,
  deps: unknown[] = [],
): UseFirestoreQueryResult<T> {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isFirstLoad = useRef(true);

  useEffect(() => {
    setLoading(true);

    const query = queryFn();
    const unsubscribe = query.onSnapshot(
      (snapshot) => {
        const results = snapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() }) as T,
        );
        setData(results);
        setLoading(false);
        setError(null);
        isFirstLoad.current = false;
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, deps);

  return { data, loading, error };
}
