import { useState } from "react";
import { supabase } from "./supabase";
import type { Region, Subsidy } from "./types";

const CHUNK_SIZE = 500;

const DataUploader = () => {
  const [status, setStatus] = useState("대기 중...");
  const [progress, setProgress] = useState("");
  const [jsonInput, setJsonInput] = useState("");

  const uploadData = async () => {
    if (!jsonInput) return alert("데이터를 넣어주세요");

    let data: (Region | Subsidy)[];
    try {
      data = JSON.parse(jsonInput);
    } catch (error: unknown) {
      console.error(error);
      return alert("JSON 형식이 아닙니다.");
    }

    if (!Array.isArray(data)) return alert("데이터는 배열([]) 형식이어야 합니다.");
    if (!confirm(`총 ${data.length}건의 데이터를 업로드합니다.\n업로드 전 해당 지역의 기존 보조금 데이터는 삭제됩니다. 진행할까요?`)) return;

    setStatus("기존 데이터 정리 중...");

    try {
      const regions = data.filter((item): item is Region => "sido" in item && !!item.sido);
      const subsidies = data.filter((item): item is Subsidy => !("sido" in item && item.sido));

      // 보조금 데이터가 있으면 해당 region_id의 기존 데이터 삭제
      if (subsidies.length > 0) {
        const uniqueRegionIds = [...new Set(subsidies.map((item) => item.region_id))];
        setProgress(`정리 중: ${uniqueRegionIds.length}개 지역 데이터 삭제 중...`);

        for (const rid of uniqueRegionIds) {
          const { error: deleteError } = await supabase
            .from("subsidies")
            .delete()
            .eq("region_id", rid);

          if (deleteError) throw deleteError;
          console.log(`Region ID ${rid} 기존 데이터 삭제 완료`);
        }
      }

      // 1. regions 먼저 업로드 (FK 때문에 선행 필요)
      if (regions.length > 0) {
        setStatus("regions 업로드 중...");
        const { error: regionsError } = await supabase.from("regions").upsert(regions, {
          onConflict: "region_id"
        });
        if (regionsError) throw regionsError;
      }

      // 2. subsidies 청크 단위 업로드
      if (subsidies.length > 0) {
        setStatus("업로드 시작...");
        const totalChunks = Math.ceil(subsidies.length / CHUNK_SIZE);
        for (let i = 0; i < totalChunks; i++) {
          const start = i * CHUNK_SIZE;
          const chunk = subsidies.slice(start, start + CHUNK_SIZE);
          const { error: subsError } = await supabase.from("subsidies").insert(chunk);
          if (subsError) throw subsError;
          const percent = Math.round(((i + 1) / totalChunks) * 100);
          setProgress(`업로드 중: ${i + 1}/${totalChunks} 그룹 완료 (${percent}%)`);
        }
      }

      setStatus("🎉 데이터 교체 성공!");
      setProgress("");
      setJsonInput("");
    } catch (error: unknown) {
      console.error(error);
      setStatus("실패: " + (error as Error).message);
      setProgress("데이터 복구를 위해 콘솔창을 확인해주세요.");
    }
  };

  return (
    <div style={{ padding: "20px", border: "2px solid #3182F6", margin: "20px", backgroundColor: "#f0f8ff", borderRadius: "12px" }}>
      <h3>🚀 스마트 보조금 업로더 (지역별 교체 방식)</h3>
      <p style={{ fontSize: "0.9rem", color: "#666" }}>
        * 입력한 JSON의 지역 ID와 일치하는 기존 데이터는 자동으로 삭제 후 새로 등록됩니다.
      </p>
      <p>상태: <strong>{status}</strong></p>
      <p style={{ color: "blue", fontWeight: "bold" }}>{progress}</p>

      <textarea
        rows={10}
        style={{ width: "100%", marginBottom: "10px", padding: "10px", borderRadius: "8px", border: "1px solid #ccc" }}
        placeholder="JSON 데이터를 붙여넣으세요"
        value={jsonInput}
        onChange={(e) => setJsonInput(e.target.value)}
      />

      <button
        onClick={uploadData}
        style={{ padding: "15px 30px", fontSize: "16px", cursor: "pointer", backgroundColor: "#3182F6", color: "white", border: "none", borderRadius: "8px", width: "100%" }}
      >
        데이터 교체 및 업로드 시작
      </button>
    </div>
  );
};

export default DataUploader;
