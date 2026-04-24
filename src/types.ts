export interface Region {
  region_id: number;
  sido: string;
  sigungu: string;
}

export interface Subsidy {
  id: string;
  region_id: number;
  category: string | null;
  manufacturer: string | null;
  model_name: string | null;
  model_detail: string | null;
  national_subsidy: number | null;
  local_subsidy: number | null;
  total_subsidy: number | null;
  // 지역 전체 조회 시 JOIN으로 채워지는 optional 필드
  sido?: string;
  sigungu?: string;
}