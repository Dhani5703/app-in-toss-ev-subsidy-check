import { useState, useCallback } from 'react';
import { GoogleAdMob } from '@apps-in-toss/web-framework';

// 테스트용 광고 ID (실제 배포 시 변경 필요)
const TEST_AD_UNIT_ID = 'ait-ad-test-interstitial-id';

export const useAdMob = () => {
  const [adLoadStatus, setAdLoadStatus] = useState<'not_loaded' | 'loading' | 'loaded' | 'failed'>('not_loaded');
  const [isAdShowing, setIsAdShowing] = useState(false);

  // 광고 로드
  const loadAd = useCallback(() => {
    if (GoogleAdMob.loadAdMobInterstitialAd.isSupported() !== true) {
      console.warn('AdMob not supported');
      return;
    }

    setAdLoadStatus('loading');

    const cleanup = GoogleAdMob.loadAdMobInterstitialAd({
      options: {
        adUnitId: TEST_AD_UNIT_ID,
      },
      onEvent: (event: { type: string; data?: unknown }) => {
        console.log('광고 로드 이벤트:', event);
        if (event.type === 'loaded') {
          console.log('광고 로드 성공', event.data);
          setAdLoadStatus('loaded');
        } else if (event.type === 'clicked') {
          console.log('광고 클릭');
        } else if (event.type === 'dismissed') {
          console.log('광고 닫힘');
          setIsAdShowing(false);
          setAdLoadStatus('not_loaded');
        } else if (event.type === 'failedToShow') {
          console.log('광고 보여주기 실패');
          setIsAdShowing(false);
          setAdLoadStatus('failed');
        } else if (event.type === 'impression') {
          console.log('광고 노출');
        } else if (event.type === 'show') {
          console.log('광고 컨텐츠 보여졌음');
          setIsAdShowing(true);
        }
      },
      onError: (error) => {
        console.error('광고 불러오기 실패', error);
        setAdLoadStatus('failed');
      },
    });

    return cleanup;
  }, []);

  // 광고 표시
  const showAd = useCallback(() => {
    if (GoogleAdMob.showAdMobInterstitialAd.isSupported() !== true) {
      console.warn('AdMob show not supported');
      return Promise.resolve();
    }

    return new Promise<void>((resolve) => {
      GoogleAdMob.showAdMobInterstitialAd({
        options: {
          adUnitId: TEST_AD_UNIT_ID,
        },
        onEvent: (event: { type: string }) => {
          console.log('광고 show 이벤트:', event);
          if (event.type === 'requested') {
            console.log('광고 보여주기 요청 완료');
            setAdLoadStatus('not_loaded');
          }
        },
        onError: (error) => {
          console.error('광고 보여주기 실패', error);
          setIsAdShowing(false);
          resolve(); // 실패해도 계속 진행
        },
      });

      // dismissed 이벤트는 loadAd의 onEvent에서 처리됨
      // 광고가 닫힐 때까지 대기하기 위해 약간의 딜레이 추가
      const checkDismissed = setInterval(() => {
        if (!isAdShowing && adLoadStatus === 'not_loaded') {
          clearInterval(checkDismissed);
          resolve();
        }
      }, 500);

      // 최대 30초 타임아웃
      setTimeout(() => {
        clearInterval(checkDismissed);
        resolve();
      }, 30000);
    });
  }, [isAdShowing, adLoadStatus]);

  // 광고 로드 및 표시 (통합)
  const loadAndShowAd = useCallback(async () => {
    // 광고 지원 여부 체크
    if (GoogleAdMob.loadAdMobInterstitialAd.isSupported() !== true) {
      console.warn('AdMob not supported, skipping ad');
      return;
    }

    // 광고 로드
    const cleanup = loadAd();
    
    // 광고 로드 대기 (최대 5초)
    const startTime = Date.now();
    while (adLoadStatus !== 'loaded' && adLoadStatus !== 'failed') {
      if (Date.now() - startTime > 5000) {
        console.warn('광고 로드 타임아웃');
        break;
      }
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    // 광고 표시
    if (adLoadStatus === 'loaded') {
      await showAd();
    } else {
      console.warn('광고 로드 실패 또는 타임아웃, 광고 스킵');
    }

    cleanup?.();
  }, [loadAd, showAd, adLoadStatus]);

  return {
    adLoadStatus,
    isAdShowing,
    loadAd,
    showAd,
    loadAndShowAd,
  };
};



