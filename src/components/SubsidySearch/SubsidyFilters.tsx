interface SubsidyFiltersProps {
  manufacturerList: string[];
  selectedManufacturer: string;
  searchKeyword: string;
  onManufacturerChange: (manufacturer: string) => void;
  onSearchKeywordChange: (keyword: string) => void;
}

/**
 * 제조사 필터 및 모델명 검색 컴포넌트
 */
export function SubsidyFilters({
  manufacturerList,
  selectedManufacturer,
  searchKeyword,
  onManufacturerChange,
  onSearchKeywordChange
}: SubsidyFiltersProps) {
  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      gap: '12px',
      marginBottom: '20px',
      padding: '0 16px'
    }}>
      {/* 제조사 필터 */}
      <select
        value={selectedManufacturer}
        onChange={(e) => onManufacturerChange(e.target.value)}
        style={{
          width: '100%',
          padding: '14px 16px',
          fontSize: '16px',
          border: '1px solid #e5e8eb',
          borderRadius: '12px',
          backgroundColor: '#fff',
          cursor: 'pointer',
          fontFamily: 'inherit'
        }}
      >
        <option value="">전체 제조사</option>
        {manufacturerList.map((manufacturer) => (
          <option key={manufacturer} value={manufacturer}>
            {manufacturer}
          </option>
        ))}
      </select>

      {/* 검색 입력 */}
      <div style={{ position: 'relative' }}>
        <input
          type="text"
          placeholder="모델명으로 검색"
          value={searchKeyword}
          onChange={(e) => onSearchKeywordChange(e.target.value)}
          style={{
            width: '100%',
            padding: '14px 16px 14px 44px',
            fontSize: '16px',
            border: '1px solid #e5e8eb',
            borderRadius: '12px',
            backgroundColor: '#fff',
            fontFamily: 'inherit',
            outline: 'none'
          }}
          onFocus={(e) => e.currentTarget.style.borderColor = '#3182F6'}
          onBlur={(e) => e.currentTarget.style.borderColor = '#e5e8eb'}
        />
        <img 
          src="https://static.toss.im/2d-emojis/png/4x/u1F50D.png"
          alt="돋보기"
          style={{
            position: 'absolute',
            left: '16px',
            top: '50%',
            transform: 'translateY(-50%)',
            width: '20px',
            height: '20px'
          }}
        />
      </div>
    </div>
  );
}



