import { Result } from '@toss/tds-mobile';

interface EmptyStateProps {
  type: 'initial' | 'no-data' | 'no-results';
}

/**
 * 빈 상태 표시 컴포넌트
 */
export function EmptyState({ type }: EmptyStateProps) {
  if (type === 'initial') {
    return (
      <div style={{ padding: '80px 20px' }}>
        <Result
          figure={
            <img 
              src="https://static.toss.im/2d-emojis/png/4x/u1F50D.png"
              alt="돋보기"
              style={{
                width: '56px',
                height: '56px'
              }}
            />
          }
          description="지역을 선택하고 조회해요"
        />
      </div>
    );
  }

  if (type === 'no-data') {
    return (
      <div style={{ padding: '40px 20px' }}>
        <Result
          figure={<div style={{ fontSize: '56px' }}>🚧</div>}
          title="해당 지역은 데이터를 준비하고 있어요"
          description="빠르게 추가할게요"
        />
      </div>
    );
  }

  // no-results - TDS Result 컴포넌트 사용
  return (
    <div style={{ padding: '80px 20px' }}>
      <Result
        title="검색 조건에 맞는 차량이 없어요"
        description="다른 제조사나 검색어를 입력해보세요"
      />
    </div>
  );
}



