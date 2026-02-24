import { useState, useEffect, useCallback, useRef } from 'react';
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
 * 
 * @example
 * ```tsx
 * const { bannerRef, isAdSupported } = useTossBanner({
 *   adGroupId: 'ait-ad-test-banner-id',
 *   theme: 'light',
 *   tone: 'blackAndWhite',
 *   variant: 'card',
 * });
 * 
 * return (
 *   <div>
 *     {isAdSupported && (
 *       <div ref={bannerRef} style={{ width: '100%', height: '96px' }} />
 *     )}
 *   </div>
 * );
 * ```
 */
export function useTossBanner(options: UseTossBannerOptions, callbacks?: BannerCallbacks) {
  const {
    adGroupId,
    theme = 'light',
    tone = 'blackAndWhite',
    variant = 'card',
  } = options;

  const [isAdInitialized, setIsAdInitialized] = useState(false);
  const bannerRef = useRef<HTMLDivElement>(null);

  // TossAds 지원 여부 확인
  const isAdSupported = (() => {
    try {
      return TossAds?.initialize?.isSupported && TossAds.initialize.isSupported();
    } catch {
      return false;
    }
  })();

  // 배너 광고 초기화
  useEffect(() => {
    if (isAdInitialized || !isAdSupported) return;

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
  }, [isAdInitialized, isAdSupported]);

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
            console.log('광고 노출됨:', payload.slotId);
            callbacks?.onAdViewable?.(payload);
          },
          onAdImpression: (payload: { slotId: string }) => {
            console.log('광고 노출 기록됨:', payload.slotId);
            callbacks?.onAdImpression?.(payload);
          },
          onAdClicked: (payload: { slotId: string }) => {
            console.log('광고 클릭됨:', payload.slotId);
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
    isAdSupported,
    isAdInitialized,
  };
}
