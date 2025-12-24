import { useState, useEffect } from "react";
import { db } from "./firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import type { Region, Subsidy } from "./types";
import { Button } from '@toss/tds-mobile';

// ✅ 1. 제조사 정렬 순서 정의 (원하는 순서대로 배열에 나열)
// DB에 저장된 제조사 명칭과 띄어쓰기까지 정확히 일치해야 합니다.
const MANUFACTURER_ORDER = [
  "현대자동차",
  "기아",
  "르노코리아",
  "BMW",
  "테슬라코리아",
  "메르세데스벤츠코리아",
  "폭스바겐그룹코리아",
  "KG모빌리티",
  "폴스타오토모티브코리아",
  "볼보자동차",
  "비와이디", // BYD (혹시 몰라 추가)
  "명신",     // 쎄보 제조사
  "쎄보모빌리티",
  "마이브",
  "스마트이브이",
  "케이에스티일렉트릭", // 마이클 제조사
  "대창모터스",
  "이브이케이엠씨"
];

const SubsidySearch = () => {
  // --- 상태(State) 관리 ---
  const [regions, setRegions] = useState<Region[]>([]); // 전체 지역 데이터
  const [selectedSido, setSelectedSido] = useState<string>(""); // 선택된 시/도
  const [selectedSigungu, setSelectedSigungu] = useState<string>(""); // 선택된 시/군/구
  const [subsidies, setSubsidies] = useState<Subsidy[]>([]); // 검색된 보조금 결과
  const [loading, setLoading] = useState<boolean>(false);
  const [hasSearched, setHasSearched] = useState<boolean>(false); // 조회를 한 번이라도 했는지
  
  // 필터링 상태
  const [selectedManufacturer, setSelectedManufacturer] = useState<string>(""); // 제조사 필터
  const [searchKeyword, setSearchKeyword] = useState<string>(""); // 모델명 검색

  // --- 1. 처음 로딩될 때 지역 정보 가져오기 ---
  useEffect(() => {
    const fetchRegions = async () => {
      const q = query(collection(db, "regions")); // 'regions' 컬렉션 다 가져오기
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map((doc) => doc.data() as Region);
      setRegions(data);
    };
    fetchRegions();
  }, []);

  // --- 2. 시/도 목록 만들기 (region_id 기준 오름차순 정렬) ---
  const sidoList = Array.from(new Set(regions.map((r) => r.sido)))
    .map((sido) => {
      // 각 시/도의 최소 region_id 찾기
      const minRegionId = Math.min(
        ...regions.filter((r) => r.sido === sido).map((r) => r.region_id)
      );
      return { sido, minRegionId };
    })
    .sort((a, b) => a.minRegionId - b.minRegionId)
    .map((item) => item.sido);

  // --- 3. 선택된 시/도에 해당하는 시/군/구 목록 필터링 (region_id 기준 정렬) ---
  const sigunguList = regions
    .filter((r) => r.sido === selectedSido && r.sigungu) // 시군구가 있는 것만
    .sort((a, b) => a.region_id - b.region_id)
    .map((r) => r.sigungu);

  // --- 4. 필터링된 결과 계산 ---
  const filteredSubsidies = subsidies.filter((item) => {
    // 제조사 필터
    if (selectedManufacturer && item.manufacturer !== selectedManufacturer) {
      return false;
    }
    
    // 모델명 검색
    if (searchKeyword && !item.model_detail.toLowerCase().includes(searchKeyword.toLowerCase())) {
      return false;
    }
    
    return true;
  });

  // 제조사 목록 추출 (조회된 결과에서)
  const manufacturerList = Array.from(new Set(subsidies.map((s) => s.manufacturer)));

  // --- 5. 조회 버튼 클릭 시 실행될 함수 ---
  const handleSearch = async () => {
    if (!selectedSido) {
      alert("시/도를 선택해주세요!");
      return;
    }

    setLoading(true);
    setHasSearched(true); // 조회했음을 기록
    // 필터 초기화
    setSelectedManufacturer("");
    setSearchKeyword("");
    
    try {
      // 선택된 시/도 + 시/군/구에 맞는 region_id 찾기
      const targetRegion = regions.find(
        (r) => r.sido === selectedSido && r.sigungu === selectedSigungu
      );

      if (!targetRegion) {
        alert("해당 지역 정보를 찾을 수 없습니다.");
        setLoading(false);
        return;
      }

      // DB에서 해당 region_id를 가진 보조금 데이터 쿼리
      const q = query(
        collection(db, "subsidies"),
        where("region_id", "==", targetRegion.region_id)
      );

      const querySnapshot = await getDocs(q);
      const rawData = querySnapshot.docs.map((doc) => doc.data() as Subsidy);

      // ✅ 6. 잘못된 데이터 필터링 (헤더 행 등 제외)
      const validData = rawData.filter((item) => {
        // "제조사"라는 이름의 잘못된 데이터 제외
        if (item.manufacturer === "제조사") return false;
        // 보조금이 모두 0인 이상한 데이터 제외
        if (item.national_subsidy === 0 && item.local_subsidy === 0) return false;
        return true;
      });

      // ✅ 7. 정렬 로직 적용 (제조사 커스텀 순서 -> 모델명 오름차순)
      const sortedData = validData.sort((a, b) => {
        const indexA = MANUFACTURER_ORDER.indexOf(a.manufacturer);
        const indexB = MANUFACTURER_ORDER.indexOf(b.manufacturer);

        // 1차 기준: 제조사 (Custom Order)
        // 둘 다 리스트에 있으면 순서 비교
        if (indexA !== -1 && indexB !== -1) {
          if (indexA !== indexB) return indexA - indexB;
        }
        // A만 리스트에 있으면 A가 먼저
        if (indexA !== -1 && indexB === -1) return -1;
        // B만 리스트에 있으면 B가 먼저
        if (indexA === -1 && indexB !== -1) return 1;

        // 2차 기준: 모델명 (문자열 오름차순) - 제조사가 같거나 둘 다 리스트에 없을 때
        return a.model_name.localeCompare(b.model_name);
      });

      setSubsidies(sortedData);
    } catch (error) {
      console.error("검색 실패:", error);
      alert("데이터를 불러오는데 실패했습니다.");
    }
    setLoading(false);
  };

  return (
    <div style={{ 
      backgroundColor: '#fff',

    }}>
      {/* 헤더 */}
      <div style={{ 
        padding: '8px 24px',
        backgroundColor: '#fff',
        borderBottom: '1px solid #f2f4f6'
      }}>
        <h1 style={{
          fontSize: '28px',
          fontWeight: 700,
          color: '#191F28',
          margin: 0,
          lineHeight: 1.3
        }}>
          우리 지역 전기차 보조금
        </h1>
        <p style={{
          fontSize: '16px',
          color: '#6B7684',
          margin: '12px 0 0 0',
          lineHeight: 1.5
        }}>
          지역을 선택하고 차량별 보조금을 확인하세요
        </p>
      </div>

      {/* 필터 영역 */}
      <div style={{ padding: '20px', backgroundColor: '#f9fafb' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* 시/도 선택 */}
          <div>
            <select
              value={selectedSido}
              onChange={(e) => {
                setSelectedSido(e.target.value);
                setSelectedSigungu("");
                setSubsidies([]); // 조회 결과 초기화
                setHasSearched(false); // 조회 상태 초기화
              }}
              style={{
                width: '100%',
                padding: '16px 18px',
                fontSize: '17px',
                border: '1px solid #e5e8eb',
                borderRadius: '12px',
                backgroundColor: '#fff',
                cursor: 'pointer',
                fontFamily: 'inherit'
              }}
            >
              <option value="">시/도를 선택하세요</option>
              {sidoList.map((sido) => (
                <option key={sido} value={sido}>
                  {sido}
                </option>
              ))}
            </select>
          </div>

          {/* 시/군/구 선택 */}
          {selectedSido && (
            <div>
            
              <select
                value={selectedSigungu}
                onChange={(e) => {
                  setSelectedSigungu(e.target.value);
                  setSubsidies([]); // 조회 결과 초기화
                  setHasSearched(false); // 조회 상태 초기화
                }}
                disabled={sigunguList.length === 0}
                style={{
                  width: '100%',
                  padding: '16px 18px',
                  fontSize: '17px',
                  border: '1px solid #e5e8eb',
                  borderRadius: '12px',
                  backgroundColor: sigunguList.length === 0 ? '#f9fafb' : '#fff',
                  cursor: sigunguList.length === 0 ? 'not-allowed' : 'pointer',
                  fontFamily: 'inherit'
                }}
              >
                <option value="">
                  {sigunguList.length === 0 ? "전체(시/군/구 없음)" : "시/군/구를 선택하세요"}
                </option>
                {sigunguList.map((sigungu) => (
                  <option key={sigungu} value={sigungu}>
                    {sigungu}
                  </option>
                ))}
              </select>
            </div>
          )}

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
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between', 
              marginBottom: '20px',
              padding: '0 16px'
            }}>
              <h2 style={{
                fontSize: '19px',
                fontWeight: 600,
                color: '#191F28',
                margin: 0
              }}>
                검색 결과
              </h2>
              <span style={{
                padding: '6px 12px',
                backgroundColor: '#3182F6',
                borderRadius: '18px',
                fontSize: '15px',
                fontWeight: 700,
                color: '#fff'
              }}>
                {filteredSubsidies.length}개
              </span>
            </div>

            {/* 필터 영역 */}
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '12px',
              marginBottom: '20px',
              padding: '0 16px'
            }}>
              {/* 제조사 필터 */}
              <select
                value={selectedManufacturer}
                onChange={(e) => setSelectedManufacturer(e.target.value)}
                style={{
                  width: '100%',
                  padding: '14px 16px',
                  fontSize: '16px',
                  border: '1px solid #e5e8eb',
                  borderRadius: '12px',
                  backgroundColor: '#fff',
                  cursor: 'pointer',
                  fontFamily: 'inherit'
                }}
              >
                <option value="">전체 제조사</option>
                {manufacturerList.map((manufacturer) => (
                  <option key={manufacturer} value={manufacturer}>
                    {manufacturer}
                  </option>
                ))}
              </select>
              {/* 검색 입력 */}
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  placeholder="모델명으로 검색"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '14px 16px 14px 44px',
                    fontSize: '16px',
                    border: '1px solid #e5e8eb',
                    borderRadius: '12px',
                    backgroundColor: '#fff',
                    fontFamily: 'inherit',
                    outline: 'none'
                  }}
                  onFocus={(e) => e.currentTarget.style.borderColor = '#3182F6'}
                  onBlur={(e) => e.currentTarget.style.borderColor = '#e5e8eb'}
                />
                <span style={{
                  position: 'absolute',
                  left: '16px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  fontSize: '20px'
                }}>
                  🔍
                </span>
              </div>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '0 16px' }}>
              {filteredSubsidies.length > 0 ? filteredSubsidies.map((item, index) => (
                <div
                  key={index}
                  style={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e8eb',
                    borderRadius: '16px',
                    padding: '20px',
                    transition: 'all 0.2s ease',
                    cursor: 'default'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(49, 130, 246, 0.15)';
                    e.currentTarget.style.borderColor = '#3182F6';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = 'none';
                    e.currentTarget.style.borderColor = '#e5e8eb';
                  }}
                >
                  {/* 제조사 */}
                  <p style={{
                    fontSize: '14px',
                    color: '#6B7684',
                    margin: '0 0 8px 0',
                    fontWeight: 500
                  }}>
                    {item.manufacturer}
                  </p>
                  
                  {/* 모델명 */}
                  <h3 style={{
                    fontSize: '19px',
                    fontWeight: 700,
                    color: '#191F28',
                    margin: '0 0 20px 0',
                    lineHeight: 1.5,
                    wordBreak: 'keep-all',
                    overflowWrap: 'break-word'
                  }}>
                    {item.model_detail}
                  </h3>

                  <div style={{ borderTop: '1px solid #f2f4f6', paddingTop: '18px' }}>
                    {/* 국가 보조금 */}
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      marginBottom: '12px' 
                    }}>
                      <span style={{
                        fontSize: '16px',
                        color: '#4E5968',
                        fontWeight: 500
                      }}>
                        국가 보조금
                      </span>
                      <span style={{
                        fontSize: '17px',
                        fontWeight: 600,
                        color: '#191F28'
                      }}>
                        {item.national_subsidy.toLocaleString()} 만원
                      </span>
                    </div>

                    {/* 지방 보조금 */}
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      marginBottom: '18px' 
                    }}>
                      <span style={{
                        fontSize: '16px',
                        color: '#4E5968',
                        fontWeight: 500
                      }}>
                        지방 보조금
                      </span>
                      <span style={{
                        fontSize: '17px',
                        fontWeight: 600,
                        color: '#191F28'
                      }}>
                        {item.local_subsidy.toLocaleString()} 만원
                      </span>
                    </div>

                    {/* 총 보조금 */}
                    <div style={{ 
                      borderTop: '2px solid #f2f4f6', 
                      paddingTop: '18px',
                      marginTop: '6px',
                      backgroundColor: '#f7f9fc',
                      margin: '0 -20px -20px -20px',
                      padding: '18px 20px',
                      borderBottomLeftRadius: '16px',
                      borderBottomRightRadius: '16px'
                    }}>
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center' 
                      }}>
                        <span style={{
                          fontSize: '17px',
                          fontWeight: 700,
                          color: '#191F28'
                        }}>
                          총 보조금
                        </span>
                        <span style={{
                          fontSize: '22px',
                          fontWeight: 800,
                          color: '#3182F6'
                        }}>
                          {item.total_subsidy.toLocaleString()} 만원
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )) : (
                // 필터링 결과가 없을 때
                <div style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  padding: '40px 20px',
                  textAlign: 'center'
                }}>
                  <p style={{
                    fontSize: '16px',
                    color: '#8B95A1',
                    margin: 0,
                    lineHeight: 1.5
                  }}>
                    검색 조건에 맞는 차량이 없습니다
                  </p>
                </div>
              )}
            </div>
          </>
        ) : hasSearched && subsidies.length === 0 ? (
          // 조회했는데 데이터가 없는 경우
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            justifyContent: 'center', 
            padding: '80px 20px',
            textAlign: 'center'
          }}>
            <div style={{
              fontSize: '56px',
              marginBottom: '16px'
            }}>
              🚧
            </div>
            <p style={{
              fontSize: '18px',
              fontWeight: 600,
              color: '#191F28',
              margin: '0 0 8px 0',
              lineHeight: 1.5
            }}>
              해당 지역은 데이터 준비 중입니다
            </p>
            <p style={{
              fontSize: '14px',
              color: '#A0A8B1',
              margin: 0,
              lineHeight: 1.5
            }}>
            빠른 시일 내에 추가될 예정입니다.
            </p>
          </div>
        ) : (
          // 아직 조회하지 않은 경우
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            justifyContent: 'center', 
            padding: '80px 20px',
            textAlign: 'center'
          }}>
            <div style={{
              fontSize: '56px',
              marginBottom: '16px'
            }}>
              🔍
            </div>
            <p style={{
              fontSize: '17px',
              color: '#8B95A1',
              margin: 0,
              lineHeight: 1.5
            }}>
              지역을 선택하고 조회해주세요
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SubsidySearch;
