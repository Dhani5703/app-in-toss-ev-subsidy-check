export interface Region {
    region_id: number;
    sido: string;
    sigungu: string;
  }
  
  export interface Subsidy {
    region_id: number;
    category: string;
    manufacturer: string;
    model_name: string;
    model_detail: string;
    national_subsidy: number;
    local_subsidy: number;
    total_subsidy: number;
  }