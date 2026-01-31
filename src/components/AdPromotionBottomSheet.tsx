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
          계속 조회하려면 광고 시청이 필요해요
        </BottomSheet.Header>
      }
      headerDescription={
        <BottomSheet.HeaderDescription>
        2회 이상 조회하면 광고를 1회 시청해야 해요. <br/>광고 시청 후 바로 데이터를 보여드려요.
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
              확인
            </Button>
          }
        />
      }
    >
    </BottomSheet>
  );
};



