# 리팩토링 요구사항 정의서

이 문서는 EV 보조금 조회 앱의 리팩토링 요구사항을 정의합니다.
Claude Code 또는 Cursor Agent가 이 문서를 참고해 작업할 수 있도록 작성되었습니다.

---

## 프로젝트 스택 요약

- **프레임워크**: `@apps-in-toss/web-framework` 2.4.5 (Toss 미니앱, WebView 기반)
- **UI**: `@toss/tds-mobile` 2.2.0 (TDS Mobile)
- **DB**: Supabase (PostgreSQL)
- **번들러**: Vite (granite dev / ait build 래퍼)
- **언어**: TypeScript + React 19

---

## DB 스키마

Supabase MCP는 현재 프로젝트에 미설정 상태입니다.
아래 스키마를 직접 참고해 쿼리를 작성하세요.

### `regions` 테이블

```sql
create table public.regions (
  region_id integer not null,
  sido      text    not null,
  sigungu   text    not null,
  constraint regions_pkey primary key (region_id)
);
```

| 컬럼 | 타입 | 설명 |
|------|------|------|
| `region_id` | INTEGER (PK) | 지역 고유 ID (오름차순 정렬 기준) |
| `sido` | TEXT NOT NULL | 시/도 (예: "서울특별시") |
| `sigungu` | TEXT NOT NULL | 시/군/구 (광역시 등 구 없는 경우 빈 문자열 `""`) |

- `sigungu`가 빈 문자열인 row = 해당 시/도 전체(광역시 등)를 대표하는 region

### `subsidies` 테이블

```sql
create table public.subsidies (
  id               uuid    not null default gen_random_uuid(),
  region_id        integer not null,
  category         text    null,
  manufacturer     text    null,
  model_name       text    null,
  model_detail     text    null,
  national_subsidy integer null,
  local_subsidy    integer null,
  total_subsidy    integer null,
  constraint subsidies_pkey primary key (id),
  constraint subsidies_region_id_fkey foreign key (region_id)
    references regions (region_id) on delete cascade
);

create index idx_subsidies_region_id on public.subsidies using btree (region_id);
```

| 컬럼 | 타입 | 설명 |
|------|------|------|
| `id` | UUID (PK) | 보조금 row 고유 ID |
| `region_id` | INTEGER (FK → regions, NOT NULL) | 지역 참조 |
| `category` | TEXT nullable | 차량 카테고리 |
| `manufacturer` | TEXT nullable | 제조사명 (DB 값이 `MANUFACTURER_ORDER`와 정확히 일치해야 함) |
| `model_name` | TEXT nullable | 모델명 |
| `model_detail` | TEXT nullable | 세부 모델명 (카드에 표시, 검색 대상) |
| `national_subsidy` | INTEGER nullable | 국가 보조금 (만원) |
| `local_subsidy` | INTEGER nullable | 지방 보조금 (만원) |
| `total_subsidy` | INTEGER nullable | 총 보조금 = 국가 + 지방 (만원) |

**유효 데이터 조건**: `manufacturer != '제조사'` AND (`national_subsidy` > 0 OR `local_subsidy` > 0)

> `created_at` 컬럼은 기본 스키마에 없음. `scripts/supabase-add-created-at.sql`로 별도 추가한 optional 컬럼.

---

## 현재 구조 (변경 전)

```
[지역 선택] 시/도(필수) → 시/군/구(조건부 필수)
     ↓ 버튼 클릭 (시/도 미선택 시 disabled)
[DB 조회] region_id 하나 특정 → WHERE region_id = {id}
     ↓ 결과 표시 후
[결과 내 필터] 제조사 select + 모델명 text input (클라이언트 사이드)
```

**현재 정렬**: `MANUFACTURER_ORDER` 커스텀 순서 → 모델명 오름차순

---

## 요구사항 목록

---

### REQ-1: 조회 UI 개편 — 지역/제조사/모델명을 사전 선택 후 조회

**변경 내용**:
- 지역(시/도, 시/군/구), 제조사, 모델명 검색창을 모두 조회 버튼 **위**에 배치
- 각 필드는 **"전체"** 선택 가능 (아무것도 고르지 않으면 전체 조회)
- 조회 버튼은 **항상 활성화** (`disabled` 조건 제거, 로딩 중만 비활성화)
- 조회 버튼 클릭 시 필터 값을 초기화하지 않음 (기존 `handleSearch`에서 필터 reset 코드 제거)

**버튼 disabled 조건 변경**:
```tsx
// 기존
disabled={loading || !selectedSido || (sigunguList.length > 0 && !selectedSigungu)}

// 변경 후
disabled={loading}
```

**지역 선택 "전체" 옵션 처리**:
- `selectedSido === ""` → 시/도 전체 (전체 조회)
- `selectedSigungu === ""` → 해당 시/도의 모든 시/군/구 포함

**DB 쿼리 분기 (`useSubsidies` 수정)**:
- 시/도 선택 없음: `region_id` 조건 없이 전체 조회 (페이지네이션 적용 필수 → REQ-5 참고)
- 시/도만 선택: 해당 시/도의 모든 `region_id` 목록으로 `.in("region_id", ids)` 조회
- 시/도 + 시/군/구 선택: 기존과 동일하게 단일 `region_id` `.eq("region_id", id)` 조회

---

### REQ-2: 제조사 목록을 조회 전에도 표시

**변경 내용**:
- 기존: 조회 결과에서 동적으로 `getManufacturerList(subsidies)` 추출 → 조회 후에만 보임
- 변경: `src/constants/manufacturers.ts`의 `MANUFACTURER_ORDER` 배열을 제조사 목록으로 사용
- `SubsidyFilters`를 조회 버튼 위로 이동

---

### REQ-3: 모델명 검색창을 TDS `SearchField`로 교체

**변경 파일**: `src/components/SubsidySearch/SubsidyFilters.tsx`

**현재 코드** (lines 51~82):
```tsx
<div style={{ position: 'relative' }}>
  <input type="text" placeholder="모델명으로 검색" ... />
  <img src="돋보기 이모지" ... />
</div>
```

**변경 후**:
```tsx
import { SearchField } from '@toss/tds-mobile';

<SearchField
  placeholder="모델명으로 검색"
  value={searchKeyword}
  onChange={(e) => onSearchKeywordChange(e.target.value)}
  onDeleteClick={() => onSearchKeywordChange('')}
/>
```

**TDS `SearchField` 인터페이스** (MCP로 확인된 스펙):
```typescript
interface SearchFieldProps {
  fixed?: boolean;       // 상단 고정 여부 (default: false)
  takeSpace?: boolean;   // 고정 시 공간 유지 여부 (default: true)
  onDeleteClick?: () => void;  // 삭제 버튼 클릭 콜백
  // + 일반 input HTML 속성 (value, onChange, placeholder 등) 상속
}
```

---

### REQ-4: 정렬 기준 변경

**변경 내용**: 모든 정렬 기준을 **`total_subsidy` 내림차순** (전체 보조금 많은 순)으로 통일

**변경 파일**: `src/utils/subsidyUtils.ts` → `sortSubsidies` 함수

```typescript
// 기존: MANUFACTURER_ORDER 커스텀 순서 → 모델명 오름차순
// 변경 후
export function sortSubsidies(subsidies: Subsidy[]): Subsidy[] {
  return [...subsidies].sort((a, b) => b.total_subsidy - a.total_subsidy);
}
```

> DB 서버 사이드 정렬로 처리하는 경우: Supabase 쿼리에 `.order("total_subsidy", { ascending: false })` 추가

---

### REQ-5: 페이지네이션 (무한 스크롤, 10개씩)

**변경 내용**:
- 최초 조회 시 **상위 10개**만 로드
- 스크롤이 목록 하단에 도달하면 다음 10개 자동 로드 (무한 스크롤)
- 구현 방식: Supabase `.range(from, to)` + Intersection Observer API

**Supabase 쿼리 예시**:
```typescript
const PAGE_SIZE = 10;

supabase
  .from("subsidies")
  .select("region_id, category, manufacturer, model_name, model_detail, national_subsidy, local_subsidy, total_subsidy")
  .order("total_subsidy", { ascending: false })
  .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1)
```

**`useSubsidies` 훅 변경사항**:
- `page` 상태 추가 (초기값 0)
- `hasMore` 상태 추가 (응답이 PAGE_SIZE 미만이면 `false`)
- `loadMore()` 함수 추가 (다음 페이지 로드)
- `subsidies` 상태는 누적 append (reset 시에만 초기화)

**무한 스크롤 구현** (`SubsidySearch.tsx`):
- 목록 최하단에 빈 `div` ref 배치
- `IntersectionObserver`로 해당 ref 감지 시 `loadMore()` 호출
- `hasMore && !loading` 일 때만 감지 활성화

---

### REQ-6: 카드에 지역 정보 표시

**변경 내용**: 지역 전체 조회 시 어느 지역의 보조금인지 표시

**변경 파일**: `src/types.ts`, `src/components/SubsidySearch/SubsidyCard.tsx`

**방법**:
- Supabase 쿼리 시 `regions` 테이블 JOIN 또는 별도 조회로 `sido`, `sigungu` 정보 포함
  ```typescript
  supabase
    .from("subsidies")
    .select("..., regions(sido, sigungu)")
    ...
  ```
- `Subsidy` 타입에 optional 필드 추가:
  ```typescript
  export interface Subsidy {
    // 기존 필드 유지
    sido?: string;
    sigungu?: string;
  }
  ```
- `SubsidyCard`에서 `sido`가 있을 때만 지역 정보 표시:
  ```tsx
  {subsidy.sido && (
    <span style={{ fontSize: '12px', color: '#8B95A1' }}>
      {subsidy.sido} {subsidy.sigungu || '전체'}
    </span>
  )}
  ```

---

### REQ-7: 피드형 배너 광고 삽입 (3번째 카드 다음)

**참고 문서**:
- https://developers-apps-in-toss.toss.im/ads/develop.html#피드형-배너
- https://developers-apps-in-toss.toss.im/bedrock/reference/framework/광고/BannerAd.html#인앱-광고-2-0-ver2-배너-광고-webview

---

#### 기존 리스트형 배너 vs 신규 피드형 배너 비교

| 항목 | 리스트형 (기존) | 피드형 (신규) |
|------|--------------|-------------|
| 위치 | 화면 최상단 | 카드 목록 3번째 카드 다음 |
| height | `96px` 고정 | 고정 안 함 (인라인 자동 조절) |
| adGroupId | `ait.v2.live.9d8a9194d34948da` | 피드형 전용 ID 별도 발급 필요 |
| 테스트 ID | `ait-ad-test-banner-id` | `ait-ad-test-native-image-id` |
| 컨테이너 | `padding: '4px 16px'` 래퍼 안 | `SubsidyCard`와 동일한 카드 스타일 컨테이너 |
| 훅 | `useTossBanner` (기존 유지) | 별도 컴포넌트로 직접 처리 (훅 분리) |

---

#### SDK 초기화 주의사항

`TossAds.initialize`는 **앱 전체에서 한 번만** 호출해야 합니다.
현재 `useTossBanner` 훅 내부에서 초기화를 처리하고 있어 두 번 호출하면 `[toss-ad] Already initialized.` 에러가 발생합니다.

**해결 방법**: SDK 초기화를 `App.tsx` 또는 최상위 컴포넌트로 분리하고,
두 배너 컴포넌트는 초기화 완료 여부만 전달받아 `attachBanner`만 호출하도록 구조 변경을 권장합니다.

```tsx
// App.tsx (또는 SubsidySearch.tsx 최상위)
useEffect(() => {
  if (!TossAds.initialize.isSupported()) return;
  TossAds.initialize({
    callbacks: {
      onInitialized: () => setIsAdInitialized(true),
      onInitializationFailed: (e) => console.error(e),
    },
  });
}, []);
```

기존 `useTossBanner` 훅은 리스트형 배너 전용으로 유지하고, 내부 초기화 로직은 위와 같이 외부로 이동하는 방향을 권장합니다.

---

#### 피드형 배너 구현

신규 `FeedBannerAd` 컴포넌트를 `src/components/SubsidySearch/FeedBannerAd.tsx`로 생성합니다.
훅 대신 컴포넌트 내부에서 직접 `TossAds.attachBanner`를 호출합니다.

```tsx
// src/components/SubsidySearch/FeedBannerAd.tsx
// props: isAdInitialized (SDK 초기화 완료 여부를 상위에서 받음)
// height 고정하지 않음 → 피드형 광고가 자동으로 높이 결정
// 카드와 동일한 외부 컨테이너 스타일 (border, borderRadius, padding 동일)
// isAdSupported가 false이거나 광고 없으면(onNoFill) 컨테이너 자체를 숨김
```

**카드 목록 렌더링**:
```tsx
{filteredSubsidies.map((item, index) => (
  <React.Fragment key={item.id}>
    <SubsidyCard subsidy={item} />
    {index === 2 && isAdSupported && (
      <FeedBannerAd isAdInitialized={isAdInitialized} />
    )}
  </React.Fragment>
))}
```

---

## 작업 순서 권장

1. **REQ-4** — `sortSubsidies` 함수 수정 (가장 단순)
2. **REQ-3** — `SearchField` 교체
3. **REQ-1 + REQ-2** — UI 개편 및 조회 로직 변경 (핵심 리팩토링)
4. **REQ-6** — 카드에 지역 정보 표시 (REQ-1과 연계)
5. **REQ-5** — 무한 스크롤 (REQ-1 완료 후 작업)
6. **REQ-7** — 피드형 배너 광고 (REQ-5 완료 후 작업)

---

## Supabase MCP 미설정 안내

현재 프로젝트에 Supabase MCP가 설정되어 있지 않습니다.

**Claude에게 DB 구조를 알려주는 방법**:

1. **이 문서(REQUIREMENT.md)의 "DB 스키마" 섹션을 컨텍스트로 첨부** — 가장 빠른 방법
2. **Supabase MCP 직접 설정** (선택 사항):
   - `npx @supabase/mcp-server-supabase` 패키지 사용
   - Cursor Settings → MCP → Supabase 서버 추가
   - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` 환경변수 필요
3. **SQL DDL 직접 붙여넣기**: Supabase 대시보드 → Database → Schema → SQL Editor에서 `\d regions`, `\d subsidies` 실행 후 결과 붙여넣기
