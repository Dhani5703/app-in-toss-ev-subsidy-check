import type { Subsidy } from "../../types";

interface SubsidyCardProps {
  subsidy: Subsidy;
}

/**
 * 개별 보조금 정보 카드 컴포넌트
 */
export function SubsidyCard({ subsidy }: SubsidyCardProps) {
  return (
    <div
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
        {subsidy.manufacturer}
      </p>

      {/* 지역 정보 (전체/시도 조회 시) */}
      {subsidy.sido && (
        <span style={{ fontSize: '12px', color: '#8B95A1', display: 'block', marginBottom: '8px' }}>
          {subsidy.sido} {subsidy.sigungu || '전체'}
        </span>
      )}
      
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
        {subsidy.model_detail}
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
            {(subsidy.national_subsidy ?? 0).toLocaleString()} 만원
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
            {(subsidy.local_subsidy ?? 0).toLocaleString()} 만원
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
              {(subsidy.total_subsidy ?? 0).toLocaleString()} 만원
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}



