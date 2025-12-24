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
    fontFamily: 'inherit'
  };

  const disabledSelectStyle = {
    ...selectStyle,
    backgroundColor: '#f9fafb',
    cursor: 'not-allowed'
  };

  return (
    <>
      {/* 시/도 선택 */}
      <div>
        <select
          value={selectedSido}
          onChange={(e) => onSidoChange(e.target.value)}
          style={selectStyle}
        >
          <option value="">시/도를 선택하세요</option>
          {sidoList.map((sido) => (
            <option key={sido} value={sido}>
              {sido}
            </option>
          ))}
        </select>
      </div>

      {/* 시/군/구 선택 */}
      {selectedSido && (
        <div>
          <select
            value={selectedSigungu}
            onChange={(e) => onSigunguChange(e.target.value)}
            disabled={sigunguList.length === 0}
            style={sigunguList.length === 0 ? disabledSelectStyle : selectStyle}
          >
            <option value="">
              {sigunguList.length === 0 ? "전체(시/군/구 없음)" : "시/군/구를 선택하세요"}
            </option>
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

