import { useState, useRef, useEffect } from 'react';
import { TossAds } from '@apps-in-toss/web-framework';

interface FeedBannerAdProps {
  isAdInitialized: boolean;
}

/**
 * 피드형 배너 광고 컴포넌트 (3번째 카드 다음에 삽입)
 * - height 고정 없음 (피드형 광고가 자동 조절)
 * - 광고 없음(onNoFill) 또는 실패 시 컨테이너 숨김
 */
export function FeedBannerAd({ isAdInitialized }: FeedBannerAdProps) {
  const [visible, setVisible] = useState(true);
  const adRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isAdInitialized || !adRef.current) return;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const attached = (TossAds.attach as any)('ait.v2.live.4518ee6da9a44450', adRef.current, {
      callbacks: {
        onAdRendered: () => setVisible(true),
        onNoFill: () => setVisible(false),
        onAdFailedToRender: () => setVisible(false),
      },
    }) as { destroy: () => void } | undefined;

    return () => {
      attached?.destroy();
    };
  }, [isAdInitialized]);

  if (!visible) return null;

  return (
    <div
      style={{
        backgroundColor: '#fff',
        border: '1px solid #e5e8eb',
        borderRadius: '16px',
        padding: '20px',
        overflow: 'hidden',
      }}
    >
      <div ref={adRef} />
    </div>
  );
}
