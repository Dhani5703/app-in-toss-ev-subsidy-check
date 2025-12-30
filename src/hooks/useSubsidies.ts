import { useState } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import type { Region, Subsidy } from "../types";
import { filterValidSubsidies, sortSubsidies, findTargetRegion } from "../utils/subsidyUtils";

/**
 * 보조금 데이터 조회 및 관리를 위한 훅
 */
export function useSubsidies() {
  const [subsidies, setSubsidies] = useState<Subsidy[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const searchSubsidies = async (
    regions: Region[],
    selectedSido: string,
    selectedSigungu: string
  ): Promise<Subsidy[]> => {
    if (!selectedSido) {
      alert("시/도를 선택해주세요!");
      return [];
    }

    setLoading(true);
    setHasSearched(true);

    try {
      const targetRegion = findTargetRegion(regions, selectedSido, selectedSigungu);

      if (!targetRegion) {
        alert("해당 지역 정보를 찾을 수 없습니다.");
        setLoading(false);
        return [];
      }

      const q = query(
        collection(db, "subsidies"),
        where("region_id", "==", targetRegion.region_id)
      );

      const querySnapshot = await getDocs(q);
      const rawData = querySnapshot.docs.map((doc) => doc.data() as Subsidy);

      // 유효한 데이터 필터링 및 정렬
      const validData = filterValidSubsidies(rawData);
      const sortedData = sortSubsidies(validData);

      setSubsidies(sortedData);
      return sortedData;
    } catch (error) {
      console.error("검색 실패:", error);
      alert("데이터를 불러오는데 실패했습니다.");
      return [];
    } finally {
      setLoading(false);
    }
  };
  
  const setSearchResults = (data: Subsidy[]) => {
    setSubsidies(data);
    setHasSearched(true);
  };

  const resetSubsidies = () => {
    setSubsidies([]);
    setHasSearched(false);
  };

  return {
    subsidies,
    loading,
    hasSearched,
    searchSubsidies,
    resetSubsidies,
    setSearchResults,
    setLoading
  };
}



