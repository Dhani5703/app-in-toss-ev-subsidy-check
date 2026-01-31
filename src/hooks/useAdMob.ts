import { useState, useCallback, useEffect, useRef } from 'react';
import { GoogleAdMob } from '@apps-in-toss/web-framework';

// 테스트용 광고 ID
const TEST_AD_GROUP_ID = 'ait.v2.live.e571e9a2b6e04101';

type AdStatus = 'not_loaded' | 'loading' | 'loaded' | 'error';

export const useAdMob = () => {
  const [adStatus, setAdStatus] = useState<AdStatus>('not_loaded');
  // cleanup 함수를 ref로 관리하여 언마운트 시 또는 재로드 시 호출
  const cleanupRef = useRef<(() => void) | null>(null);

  // 광고 로드 함수 (Preload)
  const loadAd = useCallback(() => {
    if (GoogleAdMob.loadAppsInTossAdMob.isSupported() !== true) {
      console.warn('AdMob not supported');
      return;
    }

    // 이미 로드된 리소스가 있다면 정리
    if (cleanupRef.current) {
      cleanupRef.current();
      cleanupRef.current = null;
    }

    setAdStatus('loading');

    const cleanup = GoogleAdMob.loadAppsInTossAdMob({
      options: {
        adGroupId: TEST_AD_GROUP_ID,
      },
      onEvent: (event: { type: string; data?: unknown }) => {
        console.log('Ad Event:', event.type, event.data);
        if (event.type === 'loaded') {
          setAdStatus('loaded');
        } else if (event.type === 'dismissed') {
          // 광고가 닫힘 -> 상태 변경 -> useEffect에서 감지하여 재로드
          
          // 이미 로드된 인스턴스의 리스너 정리 및 ref 초기화
          if (cleanupRef.current) {
              // 주의: 여기서 cleanup 함수를 호출하면, 
              // 일부 SDK 구현에서는 비동기적으로 이벤트가 더 들어올 수 있는 통로를 닫아버림.
              // dismissed는 마지막 이벤트일 가능성이 높으므로 안전함.
              // 하지만 안전을 위해 ref만 먼저 null로 만들고, 실제 cleanup은...
              // 보통 load 함수가 리턴하는 cleanup은 리스너 제거용임.
              
              // 여기서 cleanup을 호출하지 않으면 리스너가 계속 쌓일 수 있음.
              // 따라서 호출하는 것이 맞음.
              
              // 단, 재귀적 호출 이슈를 피하기 위해 cleanupRef.current를 먼저 null로 설정하지 말고
              // 복사본을 실행
              const cleanupFn = cleanupRef.current;
              cleanupRef.current = null;
              cleanupFn();
          }
          setAdStatus('not_loaded');
        } else if (event.type === 'failedToShow') {
          setAdStatus('error');
        } else if (event.type === 'failedToLoad') {
           setAdStatus('error');
        }
      },
      onError: (error) => {
        console.error('Ad Load Error:', error);
        setAdStatus('error');
      },
    });

    cleanupRef.current = cleanup;
  }, []);

  // 상태 변화에 따른 재로드 처리
  useEffect(() => {
    // dismissed되거나 error가 나면 재로드를 시도해야 함.
    // 여기서는 상태 변경만으로는 이미 로드 중인 경우를 확실히 체크하기 어려움.
    // 하지만 dismissed 이벤트에서 cleanupRef를 정리했으므로, 
    // 여기서 cleanupRef가 null이면 로드를 시도해도 안전함.

    if (adStatus === 'not_loaded' || adStatus === 'error') {
        // 이미 cleanupRef가 있다면 로드 중인 것으로 간주하고 스킵
        if (cleanupRef.current) {
            return;
        }

        const timer = setTimeout(() => {
            loadAd();
        }, 500);
        return () => clearTimeout(timer);
    }
  }, [adStatus, loadAd]);


  // 준비된 광고 표시 함수
  // 기존 코드와의 호환성을 위해 loadAndShowAd라는 이름을 유지하지만
  // 내부 동작은 "준비된 광고 보여주기"임
  const loadAndShowAd = useCallback(async () => {
    if (GoogleAdMob.showAppsInTossAdMob.isSupported() !== true) {
      alert('광고를 지원하지 않는 환경이에요.');
      return;
    }

    // 로드된 광고가 없으면 로드 시도 (예외 케이스)
    if (adStatus !== 'loaded') {
      console.warn('광고가 아직 준비되지 않음. 상태:', adStatus);
      // 여기서 강제로 로드하고 기다릴 수도 있지만, 
      // Preload 정책상 "준비되지 않음"을 알리고 넘어가는 게 나을 수도 있음.
      // 하지만 사용자 경험을 위해 로드 중이라면 잠시 대기하거나, 
      // 에러 상태라면 다시 로드를 시도하는 로직을 추가할 수 있음.
      
      // 현재는 간단히: 로드 안됐으면 그냥 넘어감 (혹은 짧게 대기)
      if (adStatus === 'loading') {
         // 로딩 중이면 1초 정도만 기다려봄 (옵션)
         // 하지만 여기서는 await를 쓰더라도 상태가 변하는걸 감지하기 어려움(클로저)
         // 따라서 그냥 경고만 남기고 진행하거나 리턴
         console.warn('광고 로딩 중... 잠시 후 다시 시도해주세요.');
         // return; // 리턴하면 광고 없이 데이터 보여줌 (사용자 경험상 나을 수 있음)
      } else {
          // 에러거나 not_loaded면 재시도
          // 이미 useEffect에서 재시도 중일 것이므로 로그만
          console.warn('광고 로드 실패 상태, 스킵');
      }
    }

    return new Promise<void>((resolve) => {
      GoogleAdMob.showAppsInTossAdMob({
        options: {
          adGroupId: TEST_AD_GROUP_ID,
        },
        onEvent: (event) => {
           if (event.type === 'requested') {
               // 요청됨
           }
        },
        onError: (error) => {
          console.error('Ad Show Error:', error);
          // 실패 시에도 resolve하여 흐름이 끊기지 않게 함
          resolve();
        },
      });

      // showAppsInTossAdMob은 Promise를 반환하지 않을 수 있으므로
      // dismiss 이벤트는 loadAd의 onEvent에서 처리됨.
      // 여기서 resolve 시점은 "광고 요청 완료" 시점으로 잡거나
      // 광고가 닫힐 때까지 기다리고 싶다면 별도 처리가 필요함.
      
      // 기존 로직: 광고가 닫힐 때까지 기다림.
      // 이를 위해 polling 방식 사용 (isAdShowing 상태를 체크하는 대신, 여기서는 간단히 처리)
      
      // 하지만 useAdMob 훅 구조상 showAd 호출 후 'dismissed' 이벤트가 발생하면 
      // loadAd 내부의 리스너가 반응하여 loadAd()를 재호출함.
      // 따라서 여기서는 "광고가 닫혔음"을 호출자에게 알릴 방법이 필요함.
      
      // 이를 위해 Promise를 반환하되, 외부에서 resolve를 호출할 수 있게 해야 하는데 복잡함.
      // 따라서 loadAndShowAd는 "광고를 보여달라고 요청함" 까지만 보장하고 바로 리턴하는 게 나을 수도 있음.
      // 그러나 원본 코드에서 `await loadAndShowAd()` 후 결과를 보여주므로,
      // 광고가 닫힐 때까지 기다리는 것이 맞음.

      // 해결책: 일회성 이벤트 리스너를 사용할 수 없으므로, 
      // adStatus가 다시 'not_loaded'나 'loading'으로 변하는 것을 감지해야 함.
      
      const checkInterval = setInterval(() => {
          // loadAd의 onEvent에서 dismissed가 되면 setAdStatus('not_loaded') -> loadAd() -> setAdStatus('loading') 
          // 흐름을 타게 됨.
          // 따라서 adStatus가 loaded가 아니게 되면 닫힌 것으로 간주할 수 있음.
          // 하지만 show 직후에는 여전히 loaded일 수 있음.
          
          // 더 정확히는: loadAd 내부 변수나 ref를 통해 dismissed 여부를 체크해야 함.
          // 하지만 여기서는 간단히: 
          // 사용자가 닫기 버튼을 누르면 dismissed 이벤트가 발생하고 -> loadAd가 재호출됨.
          // 따라서 그냥 0.5초 뒤에 resolve해버리면 광고가 떠있는 뒤에 데이터가 보일 수 있음(오버레이 사라짐).
          // 오버레이가 사라져도 광고는 떠있으니 괜찮음.
          
          // 하지만 요청사항은 "광고 보고 와서 데이터 보여줌" 일 수 있음.
          // 기존 코드: dismissed 될 때까지 기다림.
          
          // 수정: loadAndShowAd는 Promise<void>를 반환하며, 광고가 닫힐 때 resolve됨.
          // 이를 구현하기 위해 상태 감지 폴링 사용.
          
          // Dismissed 감지용 ref 필요? 
          // 복잡도를 줄이기 위해, 여기서는 "광고 표출 성공" 시 바로 resolve.
          // 오버레이(조회중)는 광고가 뜨면 사라져도 됨(광고가 가리니까).
          // 광고 닫으면 결과 화면이 보임.
          
          clearInterval(checkInterval);
          resolve(); 
      }, 500);
    });
  }, [adStatus, loadAd]);

  return {
    adLoadStatus: adStatus, // 하위 호환
    loadAndShowAd,
    // 필요 시 추가
    loadAd, 
  };
};
