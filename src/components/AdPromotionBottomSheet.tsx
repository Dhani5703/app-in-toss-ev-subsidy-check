import { BottomSheet, Button } from "@toss/tds-mobile";

interface AdPromotionBottomSheetProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const AdPromotionBottomSheet = ({
  open,
  onClose,
  onConfirm,
}: AdPromotionBottomSheetProps) => {
  return (
    <BottomSheet 
      style={{ backgroundColor: "#fff" }}
      header={
        <BottomSheet.Header>
          다른 지역 조회를 위해 광고를 시청해주세요
        </BottomSheet.Header>
      }
      headerDescription={
        <BottomSheet.HeaderDescription>
          광고 시청 후 보조금 데이터를 확인할 수 있습니다
        </BottomSheet.HeaderDescription>
      }
      open={open}
      onClose={onClose}
      cta={
        <BottomSheet.DoubleCTA
          leftButton={
            <Button variant="weak" onClick={onClose}>
              취소
            </Button>
          }
          rightButton={
            <Button onClick={onConfirm}>
              광고 보기
            </Button>
          }
        />
      }
    >
      <div style={{ height: `16px` }} />
      <div
        style={{
          display: `flex`,
          flexDirection: `column`,
          justifyContent: `center`,
          alignItems: `center`,
          padding: `20px`,
        }}
      >
        <div style={{
          fontSize: '64px',
          marginBottom: '20px'
        }}>
          📺
        </div>
        <p style={{
          fontSize: '15px',
          color: '#6B7684',
          textAlign: 'center',
          lineHeight: 1.6,
          margin: 0
        }}>
          무료 서비스 제공을 위해<br />
          짧은 광고를 시청해주세요
        </p>
      </div>
    </BottomSheet>
  );
};

