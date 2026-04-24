import type { Region } from "../types";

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
