interface ResultsHeaderProps {
  count: number | null;
}

/**
 * 검색 결과 헤더 컴포넌트
 */
export function ResultsHeader({ count }: ResultsHeaderProps) {
  return (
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
        backgroundColor: count === null ? '#C4C9D1' : '#3182F6',
        borderRadius: '18px',
        fontSize: '15px',
        fontWeight: 700,
        color: '#fff',
        minWidth: '48px',
        textAlign: 'center',
      }}>
        {count === null ? '...' : `${count.toLocaleString()}개`}
      </span>
    </div>
  );
}



