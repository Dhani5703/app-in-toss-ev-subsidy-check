import { useState, useEffect } from "react";
import { collection, query, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import type { Region } from "../types";

/**
 * 지역 정보를 Firestore에서 가져오는 훅
 */
export function useRegions() {
  const [regions, setRegions] = useState<Region[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchRegions = async () => {
      try {
        setLoading(true);
        const q = query(collection(db, "regions"));
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map((doc) => doc.data() as Region);
        setRegions(data);
        setError(null);
      } catch (err) {
        console.error("지역 데이터 로딩 실패:", err);
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    fetchRegions();
  }, []);

  return { regions, loading, error };
}



