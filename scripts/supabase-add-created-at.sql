-- subsidies 테이블에 created_at 컬럼 추가
-- 업로드 시각 확인용 (삭제+쓰기 검증)
ALTER TABLE subsidies ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();
