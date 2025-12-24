interface EmptyStateProps {
  type: 'initial' | 'no-data' | 'no-results';
}

/**
 * 빈 상태 표시 컴포넌트
 */
export function EmptyState({ type }: EmptyStateProps) {
  const containerStyle = { 
    display: 'flex', 
    flexDirection: 'column' as const, 
    alignItems: 'center', 
    justifyContent: 'center', 
    padding: type === 'no-results' ? '40px 20px' : '80px 20px',
    textAlign: 'center' as const
  };

  if (type === 'initial') {
    return (
      <div style={containerStyle}>
        <img 
          src="https://static.toss.im/2d-emojis/png/4x/u1F50D.png"
          alt="돋보기"
          style={{
            width: '56px',
            height: '56px',
            marginBottom: '16px'
          }}
        />
        <p style={{
          fontSize: '17px',
          color: '#8B95A1',
          margin: 0,
          lineHeight: 1.5
        }}>
          지역을 선택하고 조회해주세요
        </p>
      </div>
    );
  }

  if (type === 'no-data') {
    return (
      <div style={containerStyle}>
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
    );
  }

  // no-results
  return (
    <div style={containerStyle}>
      <p style={{
        fontSize: '16px',
        color: '#8B95A1',
        margin: 0,
        lineHeight: 1.5
      }}>
        검색 조건에 맞는 차량이 없습니다
      </p>
    </div>
  );
}

