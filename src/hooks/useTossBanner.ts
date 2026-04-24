import { useCallback, useRef, useEffect } from 'react';
import { TossAds } from '@apps-in-toss/web-framework';

interface UseTossBannerOptions {
  adGroupId: string;
  theme?: 'light' | 'dark';
  tone?: 'blackAndWhite' | 'grey';
  variant?: 'card' | 'expanded';
}

interface BannerCallbacks {
  onAdRendered?: (payload: { slotId: string }) => void;
  onAdViewable?: (payload: { slotId: string }) => void;
  onAdImpression?: (payload: { slotId: string }) => void;
  onAdClicked?: (payload: { slotId: string }) => void;
  onNoFill?: (payload: { slotId: string }) => void;
  onAdFailedToRender?: (payload: { error: { message: string } }) => void;
}

/**
 * 토스 앱 배너 광고를 관리하는 커스텀 훅
 * SDK 초기화(TossAds.initialize)는 상위 컴포넌트에서 처리하고
 * isAdInitialized를 전달받아 attachBanner만 담당합니다.
 *
 * @example
 * ```tsx
 * const { bannerRef } = useTossBanner(
 *   { adGroupId: 'ait-ad-test-banner-id', theme: 'light', tone: 'blackAndWhite', variant: 'card' },
 *   isAdInitialized
 * );
 *
 * return (
 *   <div>
 *     {isAdSupported && <div ref={bannerRef} style={{ width: '100%', height: '96px' }} />}
 *   </div>
 * );
 * ```
 */
export function useTossBanner(
  options: UseTossBannerOptions,
  isAdInitialized: boolean,
  callbacks?: BannerCallbacks
) {
  const {
    adGroupId,
    theme = 'light',
    tone = 'blackAndWhite',
    variant = 'card',
  } = options;

  const bannerRef = useRef<HTMLDivElement>(null);

  // 배너 광고 부착
  const attachBanner = useCallback(
    (element: HTMLElement) => {
      if (!isAdInitialized) return;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const adOptions: any = {
        theme,
        tone,
        variant,
        callbacks: {
          onAdRendered: (payload: { slotId: string }) => {
            console.log('광고 렌더링 완료:', payload.slotId);
            callbacks?.onAdRendered?.(payload);
          },
          onAdViewable: (payload: { slotId: string }) => {
            callbacks?.onAdViewable?.(payload);
          },
          onAdImpression: (payload: { slotId: string }) => {
            callbacks?.onAdImpression?.(payload);
          },
          onAdClicked: (payload: { slotId: string }) => {
            callbacks?.onAdClicked?.(payload);
          },
          onNoFill: (payload: { slotId: string }) => {
            console.warn('표시할 광고가 없습니다:', payload.slotId);
            callbacks?.onNoFill?.(payload);
          },
          onAdFailedToRender: (payload: { error: { message: string } }) => {
            console.error('광고 렌더링 실패:', payload.error.message);
            callbacks?.onAdFailedToRender?.(payload);
          },
        },
      };

      return TossAds.attach(adGroupId, element, adOptions) as
        | { destroy: () => void }
        | undefined;
    },
    [isAdInitialized, adGroupId, theme, tone, variant, callbacks],
  );

  // 배너 부착 및 정리
  useEffect(() => {
    if (!isAdInitialized || !bannerRef.current) return;

    const attached = attachBanner(bannerRef.current);

    return () => {
      attached?.destroy();
    };
  }, [isAdInitialized, attachBanner]);

  return {
    bannerRef,
  };
}
