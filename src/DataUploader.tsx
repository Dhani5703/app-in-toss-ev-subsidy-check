import { useState } from "react";
import { db } from "./firebase";
import { collection, doc, writeBatch } from "firebase/firestore";
import type { Region, Subsidy } from "./types";

const DataUploader = () => {
  const [status, setStatus] = useState("대기 중...");
  const [progress, setProgress] = useState("");
  const [jsonInput, setJsonInput] = useState("");

  const uploadData = async () => {
    if (!jsonInput) return alert("데이터를 넣어주세요");
    
    let data;
    try {
      data = JSON.parse(jsonInput);
    } catch (error: unknown) {
      console.error(error);
      return alert("JSON 형식이 아닙니다.");
    }

    if (!Array.isArray(data)) return alert("데이터는 배열([]) 형식이어야 합니다.");
    if (!confirm(`총 ${data.length}건의 데이터를 업로드합니다. 진행할까요?`)) return;

    setStatus("업로드 시작...");
    
    // 🔥 핵심: 500개씩 쪼개서 업로드 (Batch Limit 해결)
    const CHUNK_SIZE = 500;
    const totalChunks = Math.ceil(data.length / CHUNK_SIZE);
    
    try {
      for (let i = 0; i < totalChunks; i++) {
        const batch = writeBatch(db);
        const start = i * CHUNK_SIZE;
        const end = start + CHUNK_SIZE;
        const chunk = data.slice(start, end);

        chunk.forEach((item: Region | Subsidy) => {
          // region_id와 sido가 있으면 Regions 데이터 (ID 지정)
          if ('sido' in item && item.sido) {
             const docRef = doc(db, "regions", String(item.region_id));
             batch.set(docRef, item);
          } else {
             // 아니면 Subsidies 데이터 (ID 자동)
             const docRef = doc(collection(db, "subsidies"));
             batch.set(docRef, item);
          }
        });

        await batch.commit();
        const percent = Math.round(((i + 1) / totalChunks) * 100);
        setProgress(`진행 중: ${i + 1}/${totalChunks} 그룹 완료 (${percent}%)`);
      }

      setStatus("🎉 모든 데이터 업로드 성공!");
      setProgress("");
      setJsonInput(""); 

    } catch (error: unknown) {
      console.error(error);
      setStatus("실패: " + (error as Error).message);
    }
  };

  return (
    <div style={{ padding: "20px", border: "2px solid blue", margin: "20px", backgroundColor: "#f0f8ff" }}>
      <h3>🚀 대용량 데이터 업로더 (Batch 처리)</h3>
      <p>상태: <strong>{status}</strong></p>
      <p style={{ color: "blue", fontWeight: "bold" }}>{progress}</p>
      
      <textarea 
        rows={10} 
        style={{ width: "100%", marginBottom: "10px" }}
        placeholder="코랩에서 만든 통합 JSON 파일 내용을 몽땅 붙여넣으세요"
        value={jsonInput}
        onChange={(e) => setJsonInput(e.target.value)}
      />
      
      <button onClick={uploadData} style={{ padding: "15px 30px", fontSize: "16px", cursor: "pointer", backgroundColor: "#3182F6", color: "white", border: "none", borderRadius: "8px" }}>
        대량 업로드 시작
      </button>
    </div>
  );
};

export default DataUploader;