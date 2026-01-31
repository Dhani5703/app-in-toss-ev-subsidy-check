import { useState } from "react";
import { db } from "./firebase";
import { collection, doc, writeBatch, query, where, getDocs } from "firebase/firestore"; // 👈 필요한 함수들 추가
import type { Region, Subsidy } from "./types";

const DataUploader = () => {
  const [status, setStatus] = useState("대기 중...");
  const [progress, setProgress] = useState("");
  const [jsonInput, setJsonInput] = useState("");

  const uploadData = async () => {
    if (!jsonInput) return alert("데이터를 넣어주세요");
    
    let data: (Region | Subsidy)[]; // Explicit type annotation added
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
      // 1️⃣ 업로드할 데이터에서 중복되지 않는 region_id 목록 추출
      // (보조금 데이터인 경우에만 추출)
      const isSubsidyData = data.length > 0 && !('sido' in data[0]);
      
      if (isSubsidyData) {
        const uniqueRegionIds = [...new Set(data.map(item => item.region_id))];
        
        setProgress(`정리 중: ${uniqueRegionIds.length}개 지역 데이터 삭제 중...`);

        // 2️⃣ 각 region_id별로 기존 데이터 삭제
        for (const rid of uniqueRegionIds) {
          const q = query(collection(db, "subsidies"), where("region_id", "==", rid));
          const querySnapshot = await getDocs(q);
          
          if (!querySnapshot.empty) {
            const deleteBatch = writeBatch(db);
            querySnapshot.docs.forEach((doc) => {
              deleteBatch.delete(doc.ref);
            });
            await deleteBatch.commit();
            console.log(`Region ID ${rid} 기존 데이터 삭제 완료`);
          }
        }
      }

      // 3️⃣ 새로운 데이터 업로드 시작 (기존 로직 유지)
      setStatus("업로드 시작...");
      const CHUNK_SIZE = 500;
      const totalChunks = Math.ceil(data.length / CHUNK_SIZE);
      
      for (let i = 0; i < totalChunks; i++) {
        const batch = writeBatch(db);
        const start = i * CHUNK_SIZE;
        const end = start + CHUNK_SIZE;
        const chunk = data.slice(start, end);

        chunk.forEach((item: Region | Subsidy) => {
          if ('sido' in item && item.sido) {
             // Regions 데이터는 ID가 고정이라 자동으로 덮어쓰기됨
             const docRef = doc(db, "regions", String(item.region_id));
             batch.set(docRef, item);
          } else {
             // Subsidies 데이터는 자동 ID 생성
             const docRef = doc(collection(db, "subsidies"));
             batch.set(docRef, item);
          }
        });

        await batch.commit();
        const percent = Math.round(((i + 1) / totalChunks) * 100);
        setProgress(`업로드 중: ${i + 1}/${totalChunks} 그룹 완료 (${percent}%)`);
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
      <p style={{fontSize: '0.9rem', color: '#666'}}>* 입력한 JSON의 지역 ID와 일치하는 기존 데이터는 자동으로 삭제 후 새로 등록됩니다.</p>
      <p>상태: <strong>{status}</strong></p>
      <p style={{ color: "blue", fontWeight: "bold" }}>{progress}</p>
      
      <textarea 
        rows={10} 
        style={{ width: "100%", marginBottom: "10px", padding: '10px', borderRadius: '8px', border: '1px solid #ccc' }}
        placeholder="JSON 데이터를 붙여넣으세요"
        value={jsonInput}
        onChange={(e) => setJsonInput(e.target.value)}
      />
      
      <button onClick={uploadData} style={{ padding: "15px 30px", fontSize: "16px", cursor: "pointer", backgroundColor: "#3182F6", color: "white", border: "none", borderRadius: "8px", width: '100%' }}>
        데이터 교체 및 업로드 시작
      </button>
    </div>
  );
};

export default DataUploader;