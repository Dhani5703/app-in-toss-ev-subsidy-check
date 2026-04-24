import { MANUFACTURER_ORDER } from '../../constants/manufacturers';

interface SubsidyFiltersProps {
  selectedManufacturer: string;
  searchKeyword: string;
  onManufacturerChange: (manufacturer: string) => void;
  onSearchKeywordChange: (keyword: string) => void;
}

const fieldStyle = {
  width: '100%',
  padding: '16px 18px',
  fontSize: '17px',
  border: '1px solid #e5e8eb',
  borderRadius: '12px',
  backgroundColor: '#fff',
  fontFamily: 'inherit',
  height: '56px',
  boxSizing: 'border-box' as const,
};

/**
 * 제조사 필터 및 모델명 검색 컴포넌트
 */
export function SubsidyFilters({
  selectedManufacturer,
  searchKeyword,
  onManufacturerChange,
  onSearchKeywordChange
}: SubsidyFiltersProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* 제조사 필터 */}
      <select
        value={selectedManufacturer}
        onChange={(e) => onManufacturerChange(e.target.value)}
        style={{ ...fieldStyle, cursor: 'pointer' }}
      >
        <option value="">전체 제조사</option>
        {MANUFACTURER_ORDER.map((manufacturer) => (
          <option key={manufacturer} value={manufacturer}>
            {manufacturer}
          </option>
        ))}
      </select>

      {/* 모델명 검색 */}
      <div style={{ position: 'relative' }}>
        <img
          src="https://static.toss.im/2d-emojis/png/4x/u1F50D.png"
          alt="검색"
          style={{
            position: 'absolute',
            left: '18px',
            top: '50%',
            transform: 'translateY(-50%)',
            width: '20px',
            height: '20px',
            pointerEvents: 'none',
          }}
        />
        <input
          type="text"
          placeholder="모델명으로 검색"
          value={searchKeyword}
          onChange={(e) => onSearchKeywordChange(e.target.value)}
          style={{ ...fieldStyle, paddingLeft: '48px', outline: 'none' }}
          onFocus={(e) => { e.currentTarget.style.borderColor = '#3182F6'; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = '#e5e8eb'; }}
        />
      </div>
    </div>
  );
}
