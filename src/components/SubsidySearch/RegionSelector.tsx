import type { Region } from "../../types";
import { getSortedSidoList, getSigunguList } from "../../utils/subsidyUtils";

interface RegionSelectorProps {
  regions: Region[];
  selectedSido: string;
  selectedSigungu: string;
  onSidoChange: (sido: string) => void;
  onSigunguChange: (sigungu: string) => void;
}

/**
 * 시/도 및 시/군/구 선택 컴포넌트
 */
export function RegionSelector({
  regions,
  selectedSido,
  selectedSigungu,
  onSidoChange,
  onSigunguChange
}: RegionSelectorProps) {
  const sidoList = getSortedSidoList(regions);
  const sigunguList = getSigunguList(regions, selectedSido);

  const selectStyle = {
    width: '100%',
    padding: '16px 18px',
    fontSize: '17px',
    border: '1px solid #e5e8eb',
    borderRadius: '12px',
    backgroundColor: '#fff',
    cursor: 'pointer',
    fontFamily: 'inherit',
    height: '56px',
  };

  const showSigungu = selectedSido && selectedSido !== '전체' && sigunguList.length > 0;

  return (
    <>
      {/* 시/도 선택 */}
      <div>
        <select
          value={selectedSido}
          onChange={(e) => onSidoChange(e.target.value)}
          style={selectStyle}
        >
          <option value="" disabled>시/도를 선택해요</option>
          <option value="전체">시/도 전체</option>
          {sidoList.map((sido) => (
            <option key={sido} value={sido}>
              {sido}
            </option>
          ))}
        </select>
      </div>

      {/* 시/군/구 선택 — 선택된 시/도에 시/군/구 데이터가 있을 때만 표시 */}
      {showSigungu && (
        <div>
          <select
            value={selectedSigungu}
            onChange={(e) => onSigunguChange(e.target.value)}
            style={selectStyle}
          >
            <option value="" disabled>시/군을 선택해요</option>
            <option value="전체">시/군 전체</option>
            {sigunguList.map((sigungu) => (
              <option key={sigungu} value={sigungu}>
                {sigungu}
              </option>
            ))}
          </select>
        </div>
      )}
    </>
  );
}

