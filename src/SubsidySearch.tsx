import { useState } from "react";
import { Button } from '@toss/tds-mobile';
import { useRegions } from "./hooks/useRegions";
import { useSubsidies } from "./hooks/useSubsidies";
import { filterSubsidies, getManufacturerList } from "./utils/subsidyUtils";
import {
  SearchHeader,
  RegionSelector,
  ResultsHeader,
  SubsidyFilters,
  SubsidyCard,
  EmptyState
} from "./components/SubsidySearch";

const SubsidySearch = () => {
  // 커스텀 훅으로 데이터 관리
  const { regions } = useRegions();
  const { subsidies, loading, hasSearched, searchSubsidies, resetSubsidies } = useSubsidies();
  
  // 지역 선택 상태
  const [selectedSido, setSelectedSido] = useState<string>("");
  const [selectedSigungu, setSelectedSigungu] = useState<string>("");
  
  // 필터링 상태
  const [selectedManufacturer, setSelectedManufacturer] = useState<string>("");
  const [searchKeyword, setSearchKeyword] = useState<string>("");

  // 필터링된 결과 계산
  const filteredSubsidies = filterSubsidies(subsidies, selectedManufacturer, searchKeyword);
  const manufacturerList = getManufacturerList(subsidies);

  // 시/도 변경 핸들러
  const handleSidoChange = (sido: string) => {
    setSelectedSido(sido);
    setSelectedSigungu("");
    resetSubsidies();
  };

  // 시/군/구 변경 핸들러
  const handleSigunguChange = (sigungu: string) => {
    setSelectedSigungu(sigungu);
    resetSubsidies();
  };

  // 조회 버튼 클릭 핸들러
  const handleSearch = async () => {
    // 필터 초기화
    setSelectedManufacturer("");
    setSearchKeyword("");
    
    await searchSubsidies(regions, selectedSido, selectedSigungu);
  };

  return (
    <div style={{ 
      backgroundColor: '#fff',
    }}>
      {/* 헤더 */}
      <SearchHeader />

      {/* 필터 영역 */}
      <div style={{ padding: '20px', backgroundColor: '#f9fafb' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <RegionSelector
            regions={regions}
            selectedSido={selectedSido}
            selectedSigungu={selectedSigungu}
            onSidoChange={handleSidoChange}
            onSigunguChange={handleSigunguChange}
          />

          {/* 조회 버튼 */}
          <Button
            onClick={handleSearch}
            disabled={loading || !selectedSido}
            style={{
              marginTop: '4px',
              width: '100%',
              height: '60px',
              borderRadius: '12px',
              fontSize: '18px',
              fontWeight: 700
            }}
          >
            {loading ? "조회 중..." : "보조금 확인하기"}
          </Button>
        </div>
      </div>

      {/* 결과 영역 */}
      <div style={{ 
        flex: 1, 
        padding: '20px 0',
        overflowY: 'auto',
        backgroundColor: '#fff'
      }}>
        {loading ? (
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            padding: '40px 0' 
          }}>
            <p style={{
              fontSize: '15px',
              color: '#6B7684'
            }}>
              조회 중...
            </p>
          </div>
        ) : hasSearched && subsidies.length > 0 ? (
          <>
            <ResultsHeader count={filteredSubsidies.length} />

            <SubsidyFilters
              manufacturerList={manufacturerList}
              selectedManufacturer={selectedManufacturer}
              searchKeyword={searchKeyword}
              onManufacturerChange={setSelectedManufacturer}
              onSearchKeywordChange={setSearchKeyword}
            />
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '0 16px' }}>
              {filteredSubsidies.length > 0 ? (
                filteredSubsidies.map((item, index) => (
                  <SubsidyCard key={index} subsidy={item} />
                ))
              ) : (
                <EmptyState type="no-results" />
              )}
            </div>
          </>
        ) : hasSearched && subsidies.length === 0 ? (
          <EmptyState type="no-data" />
        ) : (
          <EmptyState type="initial" />
        )}
      </div>
    </div>
  );
};

export default SubsidySearch;
