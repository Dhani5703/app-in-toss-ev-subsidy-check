import { useState, useEffect } from "react";
import { supabase } from "../supabase";
import type { Region } from "../types";

/**
 * 지역 정보를 Supabase에서 가져오는 훅
 */
export function useRegions() {
  const [regions, setRegions] = useState<Region[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchRegions = async () => {
      try {
        setLoading(true);
        const { data, error: fetchError } = await supabase
          .from("regions")
          .select("region_id, sido, sigungu")
          .order("region_id", { ascending: true });

        if (fetchError) throw fetchError;
        setRegions((data as Region[]) ?? []);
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
