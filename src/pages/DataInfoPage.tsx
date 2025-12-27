
/**
 * 데이터 안내 상세 페이지
 */
export default function DataInfoPage() {

  return (
    <div>
      {/* 본문 */}
      <div style={{ padding: '0px 20px' }}>
        
        {/* 안내 헤더 */}
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{
            fontSize: '24px',
            fontWeight: 700,
            color: '#191F28',
            marginBottom: '12px'
          }}>
            보조금 데이터 안내
          </h1>
          <p style={{
            fontSize: '15px',
            lineHeight: 1.6,
            color: '#6B7684',
            margin: 0
          }}>
            정확한 보조금 확인을 위한 상세 가이드입니다
          </p>
        </div>

        {/* 정확한 정보 확인처 */}
        <section style={{ marginBottom: '40px' }}>
          <h2 style={{
            fontSize: '20px',
            fontWeight: 700,
            color: '#191F28',
            marginBottom: '16px'
          }}>
            1. 정확한 정보는 어디서 확인하나요?
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <PriorityCard
              priority="1순위"
              title="차량 구매 대리점 (카마스터)"
              reason="보조금 신청은 개인이 아니라 대리점이 시스템을 통해 대행합니다. 현재 전산상 접수가 가능한지, 대기 순번이 몇 번인지 가장 빠르게 확인 가능한 곳입니다."
              bgColor="#F0FDF4"
              borderColor="#BBF7D0"
              textColor="#166534"
            />
            
            <PriorityCard
              priority="2순위"
              title="관할 시·군·구청 환경과 (또는 기후대기과)"
              reason="지자체 담당 공무원이 예산 승인 버튼을 누르는 최종 권한자입니다. 특히 '거주 요건(전입 3개월 등)'이나 '재지원 제한' 같은 자격 문제는 여기에 물어봐야 가장 정확합니다."
              bgColor="#EFF6FF"
              borderColor="#BFDBFE"
              textColor="#1E40AF"
            />
            
            <PriorityCard
              priority="3순위"
              title="지자체 홈페이지 고시/공고란 (공고문 원문)"
              reason="앱에서는 숫자만 보이지만, 실제로는 '법인 물량 통합 시기'나 '추가 예산 편성(추경)' 같은 세부 조건이 PDF 파일(공고문)에만 적혀 있는 경우가 많습니다."
              bgColor="#F5F3FF"
              borderColor="#DDD6FE"
              textColor="#5B21B6"
            />
          </div>
        </section>

        {/* 데이터 변동 이유 */}
        <section style={{ marginBottom: '40px' }}>
          <h2 style={{
            fontSize: '20px',
            fontWeight: 700,
            color: '#191F28',
            marginBottom: '16px'
          }}>
            2. 데이터가 왜 바뀔 수 있나요?
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <DetailCard
              title="1. 데이터 갱신 시차"
              description="무공해차 통합누리집 데이터는 실시간이 아닌 일 2회 내외로 갱신됩니다. 앱에서 '잔여 대수'가 보여도 현장에서는 이미 접수가 마감되었을 수 있습니다."
            />
            
            <DetailCard
              title="2. 국비/지방비 매칭 필수"
              description="국비가 남아있더라도 해당 지역의 지방비 예산이 소진되면 보조금 지급이 중단됩니다. 두 예산이 모두 남아있는지 확인이 필요합니다."
            />
            
            <DetailCard
              title="3. 출고 기한 제한 (2개월 룰)"
              description="보조금 지급 대상자로 선정되더라도, 2개월 이내에 차량이 출고되지 않으면 자격이 자동 취소될 수 있습니다. 인기 차종은 출고 대기 기간을 꼭 체크하세요."
            />
            
            <DetailCard
              title="4. 우선순위/법인 물량 변동"
              description="현재 일반 물량이 마감되었더라도, 4분기(10월 이후)부터는 남은 법인·우선순위 물량이 일반 물량으로 통합되어 추가 신청이 가능할 수 있습니다."
            />
          </div>
        </section>

        {/* 데이터 출처 */}
        <section style={{ marginBottom: '40px' }}>
          <h2 style={{
            fontSize: '20px',
            fontWeight: 700,
            color: '#191F28',
            marginBottom: '16px'
          }}>
            3. 데이터 출처
          </h2>
          <div style={{
            backgroundColor: '#f9fafb',
            padding: '16px',
            borderRadius: '12px',
            border: '1px solid #e5e8eb'
          }}>
            <p style={{
              fontSize: '15px',
              lineHeight: 1.6,
              color: '#4E5968',
              margin: 0
            }}>
              본 앱의 보조금 데이터는 <strong>무공해차 통합누리집(ev.or.kr)</strong>에서 공시하는 
              공식 자료를 기준으로 제공됩니다. 하지만 실시간 데이터가 아니므로 반드시 위의 확인처를 통해 
              최종 확인하시기 바랍니다.
            </p>
          </div>
        </section>

        {/* 추가 안내 */}
        <section>
          <div style={{
            backgroundColor: '#F0F9FF',
            padding: '16px',
            borderRadius: '12px',
            border: '1px solid #BAE6FD'
          }}>
            <p style={{
              fontSize: '14px',
              lineHeight: 1.6,
              color: '#0C4A6E',
              margin: 0
            }}>
              💡 <strong>참고:</strong> 국고 보조금과 지방 보조금은 별도로 지급되며, 
              차량 출고 전 반드시 보조금 신청을 완료해야 합니다. 
              자세한 신청 절차는 무공해차 통합누리집에서 확인하실 수 있습니다.
            </p>
          </div>
        </section>

        {/* 하단 여백 */}
        <div style={{ height: '40px' }} />
      </div>
    </div>
  );
}

/**
 * 우선순위 카드 컴포넌트
 */
function PriorityCard({ 
  priority, 
  title, 
  reason, 
  bgColor, 
  borderColor, 
  textColor 
}: { 
  priority: string; 
  title: string; 
  reason: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
}) {
  return (
    <div style={{
      backgroundColor: bgColor,
      padding: '16px',
      borderRadius: '12px',
      border: `1px solid ${borderColor}`
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        <span style={{ 
          fontSize: '12px', 
          fontWeight: 700, 
          color: textColor,
          backgroundColor: 'rgba(255, 255, 255, 0.7)',
          padding: '4px 8px',
          borderRadius: '6px'
        }}>
          {priority}
        </span>
      </div>
      <h3 style={{
        fontSize: '15px',
        fontWeight: 700,
        color: '#191F28',
        marginBottom: '8px'
      }}>
        {title}
      </h3>
      <p style={{
        fontSize: '14px',
        lineHeight: 1.6,
        color: '#4E5968',
        margin: 0
      }}>
        {reason}
      </p>
    </div>
  );
}

/**
 * 상세 정보 카드 컴포넌트
 */
function DetailCard({ title, description }: { title: string; description: string }) {
  return (
    <div style={{
      backgroundColor: '#fff',
      padding: '16px',
      borderRadius: '12px',
      border: '1px solid #e5e8eb',
      display: 'flex',
      gap: '12px'
    }}>
      <div style={{ flex: 1 }}>
        <h3 style={{
          fontSize: '15px',
          fontWeight: 700,
          color: '#191F28',
          marginBottom: '6px'
        }}>
          {title}
        </h3>
        <p style={{
          fontSize: '14px',
          lineHeight: 1.6,
          color: '#6B7684',
          margin: 0
        }}>
          {description}
        </p>
      </div>
    </div>
  );
}

