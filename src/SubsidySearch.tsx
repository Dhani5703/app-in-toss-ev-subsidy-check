import { useState, useEffect } from "react";
import { Button, Paragraph } from '@toss/tds-mobile';
import { useNavigate } from 'react-router-dom';
import { useRegions } from "./hooks/useRegions";
import { useSubsidies } from "./hooks/useSubsidies";
import { useAdMob } from "./hooks/useAdMob";
import { filterSubsidies, getManufacturerList } from "./utils/subsidyUtils";
import {
  SearchHeader,
  RegionSelector,
  ResultsHeader,
  SubsidyFilters,
  SubsidyCard,
  EmptyState
} from "./components/SubsidySearch";
import { AdPromotionBottomSheet } from "./components/AdPromotionBottomSheet";

const SEARCH_COUNT_KEY = 'ev-subsidy-search-count';
const LAST_SEARCH_DATE_KEY = 'ev-subsidy-last-search-date';

// 오늘 날짜를 YYYY-MM-DD 형식으로 반환
const getTodayString = () => {
  const today = new Date();
  return today.toISOString().split('T')[0];
};

const SubsidySearch = () => {
  const navigate = useNavigate();
  
  // 커스텀 훅으로 데이터 관리
  const { regions } = useRegions();
  const { subsidies, loading, hasSearched, searchSubsidies, resetSubsidies } = useSubsidies();
  const { loadAndShowAd } = useAdMob();
  
  // 지역 선택 상태
  const [selectedSido, setSelectedSido] = useState<string>("");
  const [selectedSigungu, setSelectedSigungu] = useState<string>("");
  
  // 필터링 상태
  const [selectedManufacturer, setSelectedManufacturer] = useState<string>("");
  const [searchKeyword, setSearchKeyword] = useState<string>("");
  
  // 광고 관련 상태 - localStorage에서 초기값 로드 (날짜 체크)
  const [searchCount, setSearchCount] = useState<number>(() => {
    try {
      const savedDate = localStorage.getItem(LAST_SEARCH_DATE_KEY);
      const today = getTodayString();
      
      // 날짜가 다르면 카운트 리셋
      if (savedDate !== today) {
        localStorage.setItem(LAST_SEARCH_DATE_KEY, today);
        localStorage.setItem(SEARCH_COUNT_KEY, '0');
        return 0;
      }
      
      // 같은 날이면 저장된 카운트 사용
      const saved = localStorage.getItem(SEARCH_COUNT_KEY);
      return saved ? parseInt(saved, 10) : 0;
    } catch {
      return 0;
    }
  });
  const [showAdBottomSheet, setShowAdBottomSheet] = useState<boolean>(false);
  const [pendingSearch, setPendingSearch] = useState<boolean>(false);

  // searchCount가 변경될 때마다 localStorage에 저장
  useEffect(() => {
    try {
      localStorage.setItem(SEARCH_COUNT_KEY, searchCount.toString());
      localStorage.setItem(LAST_SEARCH_DATE_KEY, getTodayString());
    } catch (error) {
      console.error('Failed to save search count:', error);
    }
  }, [searchCount]);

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
    
    // 검색 횟수 증가
    const newSearchCount = searchCount + 1;
    setSearchCount(newSearchCount);
    
    // 2번째 검색부터 광고 표시
    if (newSearchCount >= 2) {
      setShowAdBottomSheet(true);
      setPendingSearch(true);
    } else {
      // 첫 번째 검색은 바로 실행
      await searchSubsidies(regions, selectedSido, selectedSigungu);
    }
  };

  // 광고 바텀시트에서 확인 클릭
  const handleAdConfirm = async () => {
    setShowAdBottomSheet(false);
    
    // 광고 로드 및 표시
    await loadAndShowAd();
    
    // 광고 종료 후 검색 실행
    if (pendingSearch) {
      await searchSubsidies(regions, selectedSido, selectedSigungu);
      setPendingSearch(false);
    }
  };

  // 광고 바텀시트 닫기
  const handleAdClose = () => {
    setShowAdBottomSheet(false);
    setPendingSearch(false);
  };

  // 안내 문구 링크 클릭 핸들러
  const handleInfoClick = () => {
    navigate('/data-info');
  };

  return (
    <>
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

          {/* 안내 문구 */}
          <div style={{
            padding: '8px 10px',
            borderRadius: '6px',
          }}>
            <p style={{ 
              fontSize: '11px',
              lineHeight: 1.4,
              color: '#8B95A1',
              margin: 0
            }}>
              본 데이터는 무공해차 통합누리집(ev.or.kr) 공시 기준이며, 실시간 접수 현황에 따라 오차가 발생할 수 있습니다. 
              <br /> 최종 지급 가능 여부는 반드시 '관할 지자체 환경과' 또는 '구매 대리점'을 통해 확인하시기 바랍니다.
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

    {/* 광고 안내 바텀시트 */}
    <AdPromotionBottomSheet
      open={showAdBottomSheet}
      onClose={handleAdClose}
      onConfirm={handleAdConfirm}
    />
  </>
  );
};

export default SubsidySearch;
