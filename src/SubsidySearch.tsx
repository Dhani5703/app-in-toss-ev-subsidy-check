import { useState, useEffect, useRef } from "react";
import React from "react";
import { Button, Paragraph } from '@toss/tds-mobile';
import { TossAds } from '@apps-in-toss/web-framework';
import { useNavigate } from 'react-router-dom';
import { useRegions } from "./hooks/useRegions";
import { useSubsidies } from "./hooks/useSubsidies";
import { useTossBanner } from "./hooks/useTossBanner";
import {
  SearchHeader,
  RegionSelector,
  ResultsHeader,
  SubsidyFilters,
  SubsidyCard,
  EmptyState,
  FeedBannerAd
} from "./components/SubsidySearch";

const SubsidySearch = () => {
  const navigate = useNavigate();

  const { regions } = useRegions();
  const { subsidies, totalCount, loading, hasSearched, hasMore, searchSubsidies, loadMore, resetSubsidies } = useSubsidies();

  // 광고 SDK 초기화 (앱 전체에서 한 번만)
  const [isAdInitialized, setIsAdInitialized] = useState(false);
  const isAdSupported = (() => {
    try {
      return TossAds?.initialize?.isSupported && TossAds.initialize.isSupported();
    } catch {
      return false;
    }
  })();

  useEffect(() => {
    if (!isAdSupported) return;
    try {
      TossAds.initialize({
        callbacks: {
          onInitialized: () => {
            console.log('광고 SDK 초기화 완료');
            setIsAdInitialized(true);
          },
          onInitializationFailed: (error) => {
            console.error('광고 SDK 초기화 실패:', error);
          },
        },
      });
    } catch (error) {
      console.warn('광고 SDK 초기화 중 오류:', error);
    }
  // isAdSupported는 렌더마다 재계산되지만 실제 변경되지 않으므로 한 번만 실행
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 리스트형 배너 광고 (최상단)
  const { bannerRef } = useTossBanner(
    {
      adGroupId: 'ait.v2.live.9d8a9194d34948da',
      theme: 'light',
      tone: 'blackAndWhite',
      variant: 'card',
    },
    isAdInitialized
  );

  // 지역 선택 상태
  const [selectedSido, setSelectedSido] = useState<string>("");
  const [selectedSigungu, setSelectedSigungu] = useState<string>("");

  // 필터링 상태
  const [selectedManufacturer, setSelectedManufacturer] = useState<string>("");
  const [searchKeyword, setSearchKeyword] = useState<string>("");

  // 무한 스크롤 (하단 감지)
  const bottomRef = useRef<HTMLDivElement>(null);
  const loadMoreRef = useRef(loadMore);
  loadMoreRef.current = loadMore;

  useEffect(() => {
    if (!hasMore || loading) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMoreRef.current();
        }
      },
      { threshold: 0.1 }
    );
    if (bottomRef.current) observer.observe(bottomRef.current);
    return () => observer.disconnect();
  }, [hasMore, loading]);

  // 시/도 변경 시 결과 초기화
  const handleSidoChange = (sido: string) => {
    setSelectedSido(sido);
    setSelectedSigungu("");
    resetSubsidies();
  };

  // 시/군/구 변경 시 결과 초기화
  const handleSigunguChange = (sigungu: string) => {
    setSelectedSigungu(sigungu);
    resetSubsidies();
  };

  // 조회 버튼 클릭 (필터 값 유지)
  const handleSearch = async () => {
    await searchSubsidies(regions, selectedSido, selectedSigungu, selectedManufacturer, searchKeyword);
  };

  const handleInfoClick = () => {
    navigate('/data-info');
  };

  return (
    <div style={{
      backgroundColor: '#f9fafb',
    }}>
      {/* 리스트형 배너 광고 영역 - 최상단 (토스 앱 환경에서만 표시) */}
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
          {/* 지역 선택 */}
          <RegionSelector
            regions={regions}
            selectedSido={selectedSido}
            selectedSigungu={selectedSigungu}
            onSidoChange={handleSidoChange}
            onSigunguChange={handleSigunguChange}
          />

          {/* 제조사 + 모델명 필터 (조회 버튼 위) */}
          <SubsidyFilters
            selectedManufacturer={selectedManufacturer}
            searchKeyword={searchKeyword}
            onManufacturerChange={setSelectedManufacturer}
            onSearchKeywordChange={setSearchKeyword}
          />

          {/* 조회 버튼 — 로딩 중만 비활성화 */}
          <Button
            onClick={handleSearch}
            disabled={loading}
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
        {loading && subsidies.length === 0 ? (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '40px 0'
          }}>
            <p style={{ fontSize: '15px', color: '#6B7684' }}>조회 중이에요</p>
          </div>
        ) : hasSearched && subsidies.length > 0 ? (
          <>
            <ResultsHeader count={totalCount} />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '0 16px' }}>
              {subsidies.map((item, index) => (
                <React.Fragment key={item.id}>
                  <SubsidyCard subsidy={item} />
                  {/* 피드형 배너 광고 — 배치당 3번째 카드(index % 10 === 2) 다음 */}
                  {index % 10 === 2 && isAdSupported && (
                    <FeedBannerAd isAdInitialized={isAdInitialized} />
                  )}
                </React.Fragment>
              ))}
            </div>

            {/* 무한 스크롤 트리거 */}
            <div ref={bottomRef} style={{ height: '1px' }} />

            {/* 추가 로딩 인디케이터 */}
            {loading && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '24px 0'
              }}>
                <div style={{
                  width: '28px',
                  height: '28px',
                  border: '3px solid #e5e8eb',
                  borderTopColor: '#3182F6',
                  borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite',
                }} />
              </div>
            )}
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
