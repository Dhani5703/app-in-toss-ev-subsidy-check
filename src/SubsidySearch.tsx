import { useState } from "react";
import { Button, Paragraph } from '@toss/tds-mobile';
import { useNavigate } from 'react-router-dom';
import { useRegions } from "./hooks/useRegions";
import { useSubsidies } from "./hooks/useSubsidies";
import { useTossBanner } from "./hooks/useTossBanner";
import { filterSubsidies, getManufacturerList, getSigunguList } from "./utils/subsidyUtils";
import {
  SearchHeader,
  RegionSelector,
  ResultsHeader,
  SubsidyFilters,
  SubsidyCard,
  EmptyState
} from "./components/SubsidySearch";

const SubsidySearch = () => {
  const navigate = useNavigate();
  
  // 커스텀 훅으로 데이터 관리
  const { regions } = useRegions();
  const { subsidies, loading, hasSearched, searchSubsidies, resetSubsidies } = useSubsidies();
  
  // 배너 광고 관리
  const { bannerRef, isAdSupported } = useTossBanner({
    adGroupId: 'ait.v2.live.9d8a9194d34948da',
    theme: 'light',
    tone: 'blackAndWhite',
    variant: 'card',
  });
  
  // 지역 선택 상태
  const [selectedSido, setSelectedSido] = useState<string>("");
  const [selectedSigungu, setSelectedSigungu] = useState<string>("");

  // 필터링 상태
  const [selectedManufacturer, setSelectedManufacturer] = useState<string>("");
  const [searchKeyword, setSearchKeyword] = useState<string>("");

  // 필터링된 결과 계산
  const filteredSubsidies = filterSubsidies(subsidies, selectedManufacturer, searchKeyword);
  const manufacturerList = getManufacturerList(subsidies);
  
  // 시/군/구 목록 가져오기 (버튼 활성화 조건에 사용)
  const sigunguList = getSigunguList(regions, selectedSido);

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

  // 안내 문구 링크 클릭 핸들러
  const handleInfoClick = () => {
    navigate('/data-info');
  };

  return (
    <div style={{ 
      backgroundColor: '#f9fafb',
    }}>
      {/* 배너 광고 영역 - 최상단 (토스 앱 환경에서만 표시) */}
      {isAdSupported && (
        <div 
          style={{ 
            width: '100%',
            padding: '4px 16px',
          }} 
        >
          <div 
            ref={bannerRef} 
            style={{ 
              width: '100%',
              height: '92px',
            }} 
          />
        </div>
      )}

      {/* 헤더 */}
      <SearchHeader />

      {/* 필터 영역 */}
      <div style={{ padding: '20px' }}>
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
            disabled={loading || !selectedSido || (sigunguList.length > 0 && !selectedSigungu)}
            style={{
              marginTop: '4px',
              width: '100%',
              height: '60px',
              borderRadius: '12px',
              fontSize: '18px',
              fontWeight: 700
            }}
          >
            {loading ? "조회 중이에요" : "보조금 확인하기"}
          </Button>

          {/* 안내 문구 */}
          <div style={{
            padding: '8px 10px',
            borderRadius: '6px',
          }}>
            <p style={{ 
              fontSize: '11px',
              lineHeight: 1.4,
              color: '#8B95A1',
              margin: 0,
              textAlign: 'left',
            }}>
              2026년 기준 보조금 데이터는 무공해차 통합누리집 공시 기준으로 업데이트돼요. 
              <br /> 실시간 접수 현황에 따라 오차가 있을 수 있어요. 
              <br /> 최종 지급 가능 여부는 관할 지자체 환경과 또는 구매 대리점에서 확인해요.
              {' '}
              <Paragraph.Link onClick={handleInfoClick} style={{ fontSize: '11px' }}>자세히</Paragraph.Link>
            </p>
          </div>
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
              조회 중이에요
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
