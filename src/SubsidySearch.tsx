import { useState, useEffect } from "react";
import { Button, Paragraph } from '@toss/tds-mobile';
import { useNavigate } from 'react-router-dom';
import { useRegions } from "./hooks/useRegions";
import { useSubsidies } from "./hooks/useSubsidies";
import { useAdMob } from "./hooks/useAdMob";
import { filterSubsidies, getManufacturerList, getSigunguList } from "./utils/subsidyUtils";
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
  const { subsidies, loading, hasSearched, searchSubsidies, resetSubsidies, setSearchResults, setLoading } = useSubsidies();
  const { loadAndShowAd } = useAdMob();
  
  // 지역 선택 상태
  const [selectedSido, setSelectedSido] = useState<string>("");
  const [selectedSigungu, setSelectedSigungu] = useState<string>("");
  
  // 이전 지역 상태 (광고 바텀시트 취소 시 복구용)
  const [prevSelectedSido, setPrevSelectedSido] = useState<string>("");
  const [prevSelectedSigungu, setPrevSelectedSigungu] = useState<string>("");
  
  // 이전 검색 결과 (광고 바텀시트 취소 시 복구용)
  const [prevSubsidies, setPrevSubsidies] = useState<typeof subsidies>([]);
  const [prevHasSearched, setPrevHasSearched] = useState<boolean>(false);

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
  const [pendingSearchResults, setPendingSearchResults] = useState<typeof subsidies | null>(null);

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
  
  // 시/군/구 목록 가져오기 (버튼 활성화 조건에 사용)
  const sigunguList = getSigunguList(regions, selectedSido);

  // 시/도 변경 핸들러
  const handleSidoChange = (sido: string) => {
    // 변경 전 상태 저장
    if (subsidies.length > 0) {
      setPrevSubsidies(subsidies);
      setPrevHasSearched(hasSearched);
    }
    setPrevSelectedSido(selectedSido);
    setPrevSelectedSigungu(selectedSigungu);
    
    setSelectedSido(sido);
    setSelectedSigungu("");
    resetSubsidies();
  };

  // 시/군/구 변경 핸들러
  const handleSigunguChange = (sigungu: string) => {
    // 변경 전 상태 저장
    if (subsidies.length > 0) {
      setPrevSubsidies(subsidies);
      setPrevHasSearched(hasSearched);
    }
    setPrevSelectedSido(selectedSido);
    setPrevSelectedSigungu(selectedSigungu);
    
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
    
    // 먼저 검색 실행 (결과 확인용)
    const results = await searchSubsidies(regions, selectedSido, selectedSigungu);
    
    // 2번째 검색부터 광고 표시 (단, 검색 결과가 있을 경우에만)
    // 수정: 3회차(searchCount === 2)에만 광고 표시하고 그 이후에는 표시하지 않음
    if (newSearchCount === 2 && results.length > 0) {
      // 검색 결과를 임시 저장하고 광고 바텀시트 표시
      setPendingSearchResults(results);
      setShowAdBottomSheet(true);
      // 화면에서 데이터 숨기기 (로딩 상태로 표시)
      resetSubsidies();
      setLoading(true);
    }
    // 1회 검색이거나 결과가 없으면, 또는 4회차 이상이면 바로 표시
  };

  // 광고 바텀시트에서 확인 클릭
  const handleAdConfirm = async () => {
    setShowAdBottomSheet(false);
    
    // 광고 로드 및 표시
    // 로딩 상태가 풀리지 않는 문제를 방지하기 위해 try-catch-finally 사용
    try {
      await loadAndShowAd();
    } catch (error) {
      console.error("Ad show failed:", error);
    } finally {
      // 광고 종료 후 (성공/실패 상관없이) 저장된 검색 결과 표시
      if (pendingSearchResults) {
        setSearchResults(pendingSearchResults);
        setPendingSearchResults(null);
        setLoading(false);
      }
    }
  };

  // 광고 바텀시트 닫기
  const handleAdClose = () => {
    setShowAdBottomSheet(false);
    
    // 사용자가 취소했으므로, 
    // 1. 검색 결과를 보여주지 않아야 함 (이전 상태 유지)
    // 2. 필터도 이전 상태로 복구해야 함
    
    setPendingSearchResults(null);
    setLoading(false);
    
    // 필터(지역 선택)를 이전 상태로 되돌리기
    if (prevSelectedSido) {
      setSelectedSido(prevSelectedSido);
      setSelectedSigungu(prevSelectedSigungu);
      
      // 이전 데이터 복구
      if (prevSubsidies.length > 0) {
        setSearchResults(prevSubsidies);
      } else if (prevHasSearched) {
        // 데이터는 없었지만 검색은 한 상태라면 (결과 없음 화면 등)
        resetSubsidies(); // 혹은 빈 배열 세팅
        // 여기서 hasSearched 상태를 true로 만들 수 있는 방법이 필요함.
        // useSubsidies 훅에서 setSearchResults([] ) 호출 시 hasSearched=true가 됨.
        setSearchResults([]);
      }
    }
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
