# Firebase → Supabase 마이그레이션 가이드

## 사전 준비

1. **Supabase 프로젝트 생성**: [supabase.com](https://supabase.com)에서 새 프로젝트 생성
2. **.env 설정**: `.env.example`을 참고해 `.env` 파일 생성
   - Supabase 대시보드 > Settings > API에서 URL과 anon key 복사

---

## 단계별 실행 순서

### Step 1. Supabase 테이블 + RLS 생성

Supabase 대시보드 → **SQL Editor** → `supabase-schema.sql` 내용 붙여넣기 → **Run** 실행

### Step 2. Firebase 데이터 Export

프로젝트 루트에서 실행 (`.env`의 `VITE_FIREBASE_*` 사용):

```bash
npm run export:firebase
```

→ `scripts/export.json` 파일 생성됨. **백업용으로 별도 저장 권장.**

### Step 3. Supabase에 Import

`.env`에 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` 설정 후:

```bash
npm run import:supabase
```

### Step 4. 앱에서 Supabase 사용

코드 변경은 이미 적용됨. `.env`에 Supabase 변수만 설정하면 앱이 Supabase에서 데이터를 불러옵니다.

### Step 5. (선택) Firebase 제거

마이그레이션 검증 완료 후:

- `package.json`에서 `firebase` 의존성 제거
- `.env`에서 `VITE_FIREBASE_*` 변수 제거

---

## RLS 설정 설명

| 테이블   | SELECT | INSERT | UPDATE | DELETE |
|----------|--------|--------|--------|--------|
| regions  | ✅ 모든 사용자 | ✅ anon | ✅ anon | - |
| subsidies| ✅ 모든 사용자 | ✅ anon | ✅ anon | ✅ anon |

읽기는 공개, 쓰기(DataUploader)는 anon key로 허용. 운영 환경에서 DataUploader를 숨기거나, 서비스 롤 키 + Edge Function으로 업로드 API를 분리할 것을 권장합니다.
