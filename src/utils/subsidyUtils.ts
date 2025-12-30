import type { Region, Subsidy } from "../types";
import { MANUFACTURER_ORDER } from "../constants/manufacturers";

/**
 * 시/도 목록을 region_id 기준 오름차순으로 정렬하여 반환
 */
export function getSortedSidoList(regions: Region[]): string[] {
  return Array.from(new Set(regions.map((r) => r.sido)))
    .map((sido) => {
      const minRegionId = Math.min(
        ...regions.filter((r) => r.sido === sido).map((r) => r.region_id)
      );
      return { sido, minRegionId };
    })
    .sort((a, b) => a.minRegionId - b.minRegionId)
    .map((item) => item.sido);
}

/**
 * 선택된 시/도에 해당하는 시/군/구 목록을 region_id 기준으로 정렬하여 반환
 */
export function getSigunguList(regions: Region[], selectedSido: string): string[] {
  return regions
    .filter((r) => r.sido === selectedSido && r.sigungu)
    .sort((a, b) => a.region_id - b.region_id)
    .map((r) => r.sigungu);
}

/**
 * 잘못된 데이터를 필터링 (헤더 행, 보조금이 모두 0인 데이터 제외)
 */
export function filterValidSubsidies(subsidies: Subsidy[]): Subsidy[] {
  return subsidies.filter((item) => {
    if (item.manufacturer === "제조사") return false;
    if (item.national_subsidy === 0 && item.local_subsidy === 0) return false;
    return true;
  });
}

/**
 * 보조금 데이터를 제조사 순서와 모델명으로 정렬
 */
export function sortSubsidies(subsidies: Subsidy[]): Subsidy[] {
  return [...subsidies].sort((a, b) => {
    const indexA = MANUFACTURER_ORDER.indexOf(a.manufacturer);
    const indexB = MANUFACTURER_ORDER.indexOf(b.manufacturer);

    // 1차 기준: 제조사 (커스텀 순서)
    if (indexA !== -1 && indexB !== -1) {
      if (indexA !== indexB) return indexA - indexB;
    }
    if (indexA !== -1 && indexB === -1) return -1;
    if (indexA === -1 && indexB !== -1) return 1;

    // 2차 기준: 모델명 (문자열 오름차순)
    return a.model_name.localeCompare(b.model_name);
  });
}

/**
 * 제조사와 검색어로 보조금 데이터 필터링
 */
export function filterSubsidies(
  subsidies: Subsidy[],
  selectedManufacturer: string,
  searchKeyword: string
): Subsidy[] {
  return subsidies.filter((item) => {
    if (selectedManufacturer && item.manufacturer !== selectedManufacturer) {
      return false;
    }
    if (searchKeyword && !item.model_detail.toLowerCase().includes(searchKeyword.toLowerCase())) {
      return false;
    }
    return true;
  });
}

/**
 * 조회된 보조금 데이터에서 제조사 목록 추출
 */
export function getManufacturerList(subsidies: Subsidy[]): string[] {
  return Array.from(new Set(subsidies.map((s) => s.manufacturer)));
}

/**
 * 선택된 시/도와 시/군/구에 해당하는 지역 정보 찾기
 */
export function findTargetRegion(
  regions: Region[],
  selectedSido: string,
  selectedSigungu: string
): Region | undefined {
  return regions.find(
    (r) => r.sido === selectedSido && r.sigungu === selectedSigungu
  );
}



