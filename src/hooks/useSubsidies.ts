import { useState, useRef } from "react";
import { supabase } from "../supabase";
import type { Region, Subsidy } from "../types";

const PAGE_SIZE = 10;

interface SearchParams {
  regions: Region[];
  selectedSido: string;
  selectedSigungu: string;
  selectedManufacturer: string;
  searchKeyword: string;
}

/**
 * 보조금 데이터 조회 및 관리를 위한 훅
 * - 서버사이드 정렬(total_subsidy 내림차순), 필터링, 페이지네이션 지원
 * - regions 테이블 JOIN으로 sido/sigungu 정보 포함
 */
export function useSubsidies() {
  const [subsidies, setSubsidies] = useState<Subsidy[]>([]);
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [hasMore, setHasMore] = useState(false);

  const searchParamsRef = useRef<SearchParams | null>(null);
  const pageRef = useRef(0);
  const loadingRef = useRef(false);
  const hasMoreRef = useRef(false);

  const fetchPage = async (params: SearchParams, pageNum: number, append: boolean) => {
    loadingRef.current = true;
    setLoading(true);

    try {
      const { selectedSido, selectedSigungu, regions, selectedManufacturer, searchKeyword } = params;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let query: any = supabase
        .from("subsidies")
        .select("id, region_id, category, manufacturer, model_name, model_detail, national_subsidy, local_subsidy, total_subsidy, regions(sido, sigungu)")
        .neq("manufacturer", "제조사")
        .or("national_subsidy.gt.0,local_subsidy.gt.0")
        .order("total_subsidy", { ascending: false })
        .range(pageNum * PAGE_SIZE, (pageNum + 1) * PAGE_SIZE - 1);

      const sidoSelected = selectedSido && selectedSido !== '전체';
      const sigunguSelected = selectedSigungu && selectedSigungu !== '전체';

      if (sidoSelected) {
        if (sigunguSelected) {
          // 시/도 + 시/군/구 선택: 단일 region_id 조회
          const target = regions.find(
            (r) => r.sido === selectedSido && r.sigungu === selectedSigungu
          );
          if (!target) {
            setLoading(false);
            loadingRef.current = false;
            return;
          }
          query = query.eq("region_id", target.region_id);
        } else {
          // 시/도만 선택 (시/군 전체): 해당 시/도의 모든 region_id 조회
          const ids = regions
            .filter((r) => r.sido === selectedSido)
            .map((r) => r.region_id);
          query = query.in("region_id", ids);
        }
      }
      // 시/도 미선택 or '전체': 전체 조회 (region_id 조건 없음)

      if (selectedManufacturer) {
        query = query.eq("manufacturer", selectedManufacturer);
      }

      if (searchKeyword) {
        query = query.ilike("model_detail", `%${searchKeyword}%`);
      }

      const { data, error } = await query;
      if (error) throw error;

      const rawData = (data ?? []) as Record<string, unknown>[];
      const subsidiesData: Subsidy[] = rawData.map((item) => ({
        id: item.id as string,
        region_id: item.region_id as number,
        category: item.category as string | null,
        manufacturer: item.manufacturer as string | null,
        model_name: item.model_name as string | null,
        model_detail: item.model_detail as string | null,
        national_subsidy: item.national_subsidy as number | null,
        local_subsidy: item.local_subsidy as number | null,
        total_subsidy: item.total_subsidy as number | null,
        sido: (item.regions as { sido: string; sigungu: string } | null)?.sido,
        sigungu: (item.regions as { sido: string; sigungu: string } | null)?.sigungu,
      }));

      const newHasMore = subsidiesData.length === PAGE_SIZE;
      hasMoreRef.current = newHasMore;
      setHasMore(newHasMore);

      if (append) {
        setSubsidies((prev) => [...prev, ...subsidiesData]);
      } else {
        setSubsidies(subsidiesData);
      }
    } catch (error) {
      console.error("검색 실패:", error);
      alert("데이터를 불러오는데 실패했습니다.");
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  };

  const fetchTotalCount = async (params: SearchParams) => {
    const { selectedSido, selectedSigungu, regions, selectedManufacturer, searchKeyword } = params;

    const sidoSelected = selectedSido && selectedSido !== '전체';
    const sigunguSelected = selectedSigungu && selectedSigungu !== '전체';

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let query: any = supabase
      .from("subsidies")
      .select("*", { count: 'exact', head: true })
      .neq("manufacturer", "제조사")
      .or("national_subsidy.gt.0,local_subsidy.gt.0");

    if (sidoSelected) {
      if (sigunguSelected) {
        const target = regions.find(
          (r) => r.sido === selectedSido && r.sigungu === selectedSigungu
        );
        if (target) query = query.eq("region_id", target.region_id);
      } else {
        const ids = regions.filter((r) => r.sido === selectedSido).map((r) => r.region_id);
        query = query.in("region_id", ids);
      }
    }

    if (selectedManufacturer) query = query.eq("manufacturer", selectedManufacturer);
    if (searchKeyword) query = query.ilike("model_detail", `%${searchKeyword}%`);

    const { count } = await query;
    setTotalCount(count ?? null);
  };

  const searchSubsidies = async (
    regions: Region[],
    selectedSido: string,
    selectedSigungu: string,
    selectedManufacturer: string,
    searchKeyword: string
  ) => {
    const params: SearchParams = {
      regions,
      selectedSido,
      selectedSigungu,
      selectedManufacturer,
      searchKeyword,
    };
    searchParamsRef.current = params;
    pageRef.current = 0;
    hasMoreRef.current = false;
    setHasMore(false);
    setHasSearched(true);
    setTotalCount(null);
    await Promise.all([fetchPage(params, 0, false), fetchTotalCount(params)]);
  };

  const loadMore = async () => {
    if (!searchParamsRef.current || loadingRef.current || !hasMoreRef.current) return;
    const nextPage = pageRef.current + 1;
    pageRef.current = nextPage;
    await fetchPage(searchParamsRef.current, nextPage, true);
  };

  const resetSubsidies = () => {
    setSubsidies([]);
    setTotalCount(null);
    setHasSearched(false);
    setHasMore(false);
    hasMoreRef.current = false;
    pageRef.current = 0;
    searchParamsRef.current = null;
  };

  return {
    subsidies,
    totalCount,
    loading,
    hasSearched,
    hasMore,
    searchSubsidies,
    loadMore,
    resetSubsidies,
  };
}
