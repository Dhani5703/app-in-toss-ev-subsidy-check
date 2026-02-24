/**
 * 검색 페이지 헤더 컴포넌트
 */
export function SearchHeader() {
  return (
    <div style={{ 
      padding: '0px 24px',
      backgroundColor: '#f9fafb',
      // borderBottom: '1px solid #f2f4f6'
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
        지역을 선택하고 차량별 보조금을 확인해요
      </p>
    </div>
  );
}



