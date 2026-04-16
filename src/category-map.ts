/**
 * category-map.ts
 *
 * VVIC 중국어 카테고리(1차 root / 2차 group / 3차 leaf) → ERP cate1cd/cate2cd 매핑.
 *
 * 원칙:
 *  - 명확한 것만 자동 분류 (manualReview: false)
 *  - S/S·F/W·기모·미니·롱·드레스·후드 유무처럼 품명만으로 확정 불가한 것은
 *    기본 코드를 부여하되 manualReview: true 로 반환
 *  - 매핑 우선순위: leaf 완전일치 > group 기반 폴백 > root 기반 폴백
 */

import type { CategoryMatch } from "./types";

// ─────────────────────────────────────────────────────────────
// 내부 규칙 타입
// ─────────────────────────────────────────────────────────────

type VvicRule = {
  /** VVIC 1차 (예: 女装) — 생략 시 any */
  root?: string;
  /** VVIC 2차 (예: 上装/外套 / 裙装 / 裤装) — 생략 시 any */
  group?: string;
  /** VVIC 3차 (예: 羽绒服) — 생략 시 group/root 폴백 규칙 */
  leaf?: string;

  cate1cd: string;
  cate2cd: string;
  cate1nm: string;
  cate2nm: string;
  manualReview: boolean;
  note?: string;
};

// ─────────────────────────────────────────────────────────────
// helper: 정규화
// ─────────────────────────────────────────────────────────────
function norm(v: string | null | undefined): string {
  return (v ?? "").replace(/\s+/g, "").toLowerCase();
}

function matches(rule: string | undefined, input: string): boolean {
  if (!rule) return true; // 생략된 필드는 any
  return norm(rule) === norm(input);
}

// ─────────────────────────────────────────────────────────────
// 규칙 테이블
// ─────────────────────────────────────────────────────────────
//
// 【여성 아우터】 女装 > 上装/外套 > leaf
// 【여성 상의】   女装 > 上装/外套 > leaf  (니트 포함)
// 【여성 세트】   女装 > 上装/外套 > leaf
// 【여성 원피스·스커트】 女装 > 裙装 > leaf
// 【여성 팬츠】  女装 > 裤装 > leaf
// 【남성】       男装 > * > leaf
// 【홈웨어】     内衣/家居 > 家居服
// 【언더웨어·악세】 内衣/家居 > *
// 【임부복】     孕妇装 > *
// 【가방·신발·악세】 箱包 / 鞋靴 / 配饰
// ─────────────────────────────────────────────────────────────

const RULES: VvicRule[] = [
  // ══════════════════════════════════════════════════════════
  // 1. 여성 아우터  (cate1cd = 01)
  // ══════════════════════════════════════════════════════════

  // --- 자동 분류 ---
  { root: "女装", group: "上装/外套", leaf: "毛呢外套", cate1cd: "01", cate2cd: "03", cate1nm: "아우터", cate2nm: "코트", manualReview: false, note: "모직 코트, 명확" },
  { root: "女装", group: "上装/外套", leaf: "风衣", cate1cd: "01", cate2cd: "03", cate1nm: "아우터", cate2nm: "코트", manualReview: false, note: "트렌치/바바리 → 기본 코트; 롱 여부는 품명 추가 확인 권장" },
  { root: "女装", group: "上装/外套", leaf: "羽绒服", cate1cd: "01", cate2cd: "07", cate1nm: "아우터", cate2nm: "패딩", manualReview: false, note: "다운패딩 명확" },
  { root: "女装", group: "上装/外套", leaf: "棉服", cate1cd: "01", cate2cd: "05", cate1nm: "아우터", cate2nm: "점퍼", manualReview: false, note: "솜점퍼/누빔 → 점퍼" },
  { root: "女装", group: "上装/外套", leaf: "短外套", cate1cd: "01", cate2cd: "01", cate1nm: "아우터", cate2nm: "자켓", manualReview: false, note: "숏자켓 명확" },
  { root: "女装", group: "上装/外套", leaf: "牛仔短外套", cate1cd: "01", cate2cd: "06", cate1nm: "아우터", cate2nm: "청자켓", manualReview: false, note: "청자켓 명확" },
  { root: "女装", group: "上装/外套", leaf: "西装", cate1cd: "01", cate2cd: "01", cate1nm: "아우터", cate2nm: "자켓", manualReview: false, note: "블레이저/정장자켓 → 자켓" },
  { root: "女装", group: "上装/外套", leaf: "皮草", cate1cd: "01", cate2cd: "08", cate1nm: "아우터", cate2nm: "퍼자켓", manualReview: false, note: "퍼/퍼자켓 명확" },

  // --- 수동 확인 (아우터로 기본 분류 후 검토) ---
  { root: "女装", group: "上装/外套", leaf: "皮衣", cate1cd: "01", cate2cd: "13", cate1nm: "아우터", cate2nm: "가죽자켓", manualReview: true, note: "가죽자켓 계열 — 품명 확인" },
  { root: "女装", group: "上装/外套", leaf: "马甲", cate1cd: "01", cate2cd: "14", cate1nm: "아우터", cate2nm: "기모조끼", manualReview: true, note: "베스트/조끼류 — 기모 여부 확인" },

  // ══════════════════════════════════════════════════════════
  // 2. 여성 니트  (cate1cd = 08)
  // ══════════════════════════════════════════════════════════

  { root: "女装", group: "上装/外套", leaf: "毛衣", cate1cd: "08", cate2cd: "01", cate1nm: "니트", cate2nm: "니트", manualReview: false, note: "니트 명확" },
  { root: "女装", group: "上装/外套", leaf: "毛衣针织", cate1cd: "08", cate2cd: "01", cate1nm: "니트", cate2nm: "니트", manualReview: false, note: "니트 명확" },
  { root: "女装", group: "上装/外套", leaf: "针织衫", cate1cd: "08", cate2cd: "02", cate1nm: "니트", cate2nm: "가디건", manualReview: false, note: "가디건류 명확" },

  // ══════════════════════════════════════════════════════════
  // 3. 여성 상의  (cate1cd = 02)
  // ══════════════════════════════════════════════════════════

  // --- 자동 ---
  { root: "女装", group: "上装/外套", leaf: "T恤", cate1cd: "02", cate2cd: "01", cate1nm: "상의", cate2nm: "티셔츠", manualReview: false },
  { root: "女装", group: "上装/外套", leaf: "衬衫", cate1cd: "02", cate2cd: "08", cate1nm: "상의", cate2nm: "셔츠", manualReview: false },
  { root: "女装", group: "上装/外套", leaf: "蕾丝雪纺", cate1cd: "02", cate2cd: "11", cate1nm: "상의", cate2nm: "블라우스", manualReview: false, note: "레이스/쉬폰" },
  { root: "女装", group: "上装/外套", leaf: "雪纺衫", cate1cd: "02", cate2cd: "11", cate1nm: "상의", cate2nm: "블라우스", manualReview: false, note: "쉬폰 블라우스" },
  { root: "女装", group: "上装/外套", leaf: "背心吊带", cate1cd: "02", cate2cd: "06", cate1nm: "상의", cate2nm: "나시티", manualReview: false, note: "슬리브리스 명확" },

  // --- 수동 (후드·기모 여부 불명확) ---
  { root: "女装", group: "上装/外套", leaf: "卫衣", cate1cd: "02", cate2cd: "03", cate1nm: "상의", cate2nm: "후드티", manualReview: true, note: "후드 없는 맨투맨일 수 있음 — 품명 확인" },
  { root: "女装", group: "上装/外套", leaf: "卫衣绒衫", cate1cd: "02", cate2cd: "02", cate1nm: "상의", cate2nm: "맨투맨", manualReview: true, note: "기모 여부·후드 유무 확인 필요" },
  { root: "女装", group: "上装/外套", leaf: "背心", cate1cd: "02", cate2cd: "06", cate1nm: "상의", cate2nm: "나시티", manualReview: true, note: "니트조끼(02/04)일 수 있음 — 소재 확인" },

  // ══════════════════════════════════════════════════════════
  // 4. 여성 세트  (cate1cd = 03)
  // ══════════════════════════════════════════════════════════

  { root: "女装", group: "上装/外套", leaf: "时尚套装", cate1cd: "03", cate2cd: "01", cate1nm: "세트", cate2nm: "투피스 세트(S/S)", manualReview: true, note: "S/S·F/W 확인 필요" },
  { root: "女装", group: "上装/外套", leaf: "其他套装", cate1cd: "03", cate2cd: "01", cate1nm: "세트", cate2nm: "투피스 세트(S/S)", manualReview: true, note: "세트 종류 확인 필요" },
  { root: "女装", group: "上装/外套", leaf: "休闲运动大码女装", cate1cd: "03", cate2cd: "03", cate1nm: "세트", cate2nm: "트레이닝복", manualReview: true, note: "단품일 수 있음" },
  { root: "女装", group: "裙装", leaf: "职业女裙套装", cate1cd: "03", cate2cd: "05", cate1nm: "세트", cate2nm: "투피스 세트(F/W)", manualReview: true, note: "정장 세트 — 계절 확인" },
  { root: "女装", group: "裤装", leaf: "职业女裤套装", cate1cd: "03", cate2cd: "05", cate1nm: "세트", cate2nm: "투피스 세트(F/W)", manualReview: true, note: "정장 세트 — 계절 확인" },

  // ══════════════════════════════════════════════════════════
  // 5. 여성 스커트 & 원피스  (cate1cd = 05)
  // ══════════════════════════════════════════════════════════

  // --- 자동 ---
  { root: "女装", group: "裙装", leaf: "牛仔半身裙", cate1cd: "05", cate2cd: "05", cate1nm: "스커트&원피스", cate2nm: "데님스커트", manualReview: false },

  // --- 수동 (미니/롱/드레스 구분 불가) ---
  { root: "女装", group: "裙装", leaf: "连衣裙", cate1cd: "05", cate2cd: "04", cate1nm: "스커트&원피스", cate2nm: "롱원피스", manualReview: true, note: "미니/롱/드레스 구분 필요 — 미니:05/09, 드레스:05/12" },
  { root: "女装", group: "裙装", leaf: "半身裙", cate1cd: "05", cate2cd: "01", cate1nm: "스커트&원피스", cate2nm: "롱스커트", manualReview: true, note: "미니 표현 있으면 05/03 미니스커트" },
  { root: "女装", group: "裙装", leaf: "毛针织裙", cate1cd: "05", cate2cd: "02", cate1nm: "스커트&원피스", cate2nm: "니트원피스", manualReview: true, note: "스커트인지 원피스인지 확인 필요" },
  { root: "女装", group: "裙装", leaf: "大码连衣裙", cate1cd: "05", cate2cd: "04", cate1nm: "스커트&원피스", cate2nm: "롱원피스", manualReview: true, note: "빅사이즈 → 길이 확인 필요" },
  { root: "女装", group: "裙装", leaf: "大码半身裙", cate1cd: "05", cate2cd: "01", cate1nm: "스커트&원피스", cate2nm: "롱스커트", manualReview: true, note: "빅사이즈 → 길이 확인 필요" },

  // ══════════════════════════════════════════════════════════
  // 6. 여성 팬츠  (cate1cd = 04)
  // ══════════════════════════════════════════════════════════

  { root: "女装", group: "裤装", leaf: "牛仔裤", cate1cd: "04", cate2cd: "03", cate1nm: "팬츠", cate2nm: "데님", manualReview: false },
  { root: "女装", group: "裤装", leaf: "休闲裤", cate1cd: "04", cate2cd: "04", cate1nm: "팬츠", cate2nm: "긴바지", manualReview: false },
  { root: "女装", group: "裤装", leaf: "西装裤/正装裤", cate1cd: "04", cate2cd: "04", cate1nm: "팬츠", cate2nm: "긴바지", manualReview: false, note: "슬랙스 — 별도 코드 없음" },
  { root: "女装", group: "裤装", leaf: "棉裤", cate1cd: "04", cate2cd: "11", cate1nm: "팬츠", cate2nm: "기모팬츠", manualReview: false, note: "방한팬츠 → 기모팬츠 명확" },
  { root: "女装", group: "裤装", leaf: "唐装/中式服饰裤子", cate1cd: "04", cate2cd: "04", cate1nm: "팬츠", cate2nm: "긴바지", manualReview: false, note: "전통 스타일 팬츠" },

  // --- 수동 ---
  { root: "女装", group: "裤装", leaf: "打底裤", cate1cd: "99", cate2cd: "02", cate1nm: "기타악세사리", cate2nm: "레깅스", manualReview: true, note: "물류비 기준 레깅스이나 상품 노출 정책 확인 필요" },

  // ══════════════════════════════════════════════════════════
  // 7. 남성 아우터  (cate1cd = 31)
  // ══════════════════════════════════════════════════════════

  { root: "男装", group: "上装/外套", leaf: "毛呢外套", cate1cd: "31", cate2cd: "01", cate1nm: "남성 아우터", cate2nm: "코트", manualReview: false },
  { root: "男装", group: "上装/外套", leaf: "风衣", cate1cd: "31", cate2cd: "01", cate1nm: "남성 아우터", cate2nm: "코트", manualReview: false },
  { root: "男装", group: "上装/外套", leaf: "羽绒服", cate1cd: "31", cate2cd: "08", cate1nm: "남성 아우터", cate2nm: "패딩", manualReview: false },
  { root: "男装", group: "上装/外套", leaf: "棉服", cate1cd: "31", cate2cd: "06", cate1nm: "남성 아우터", cate2nm: "점퍼", manualReview: false },
  { root: "男装", group: "上装/外套", leaf: "短外套", cate1cd: "31", cate2cd: "02", cate1nm: "남성 아우터", cate2nm: "자켓", manualReview: false },
  { root: "男装", group: "上装/外套", leaf: "牛仔短外套", cate1cd: "31", cate2cd: "07", cate1nm: "남성 아우터", cate2nm: "청자켓", manualReview: false },
  { root: "男装", group: "上装/外套", leaf: "西装", cate1cd: "31", cate2cd: "02", cate1nm: "남성 아우터", cate2nm: "자켓", manualReview: false },
  { root: "男装", group: "上装/外套", leaf: "皮草", cate1cd: "31", cate2cd: "10", cate1nm: "남성 아우터", cate2nm: "무스탕", manualReview: false },
  { root: "男装", group: "上装/外套", leaf: "皮衣", cate1cd: "31", cate2cd: "03", cate1nm: "남성 아우터", cate2nm: "가죽자켓", manualReview: false },

  // 수동
  { root: "男装", group: "上装/外套", leaf: "卫衣", cate1cd: "32", cate2cd: "05", cate1nm: "남성 상의", cate2nm: "후드티", manualReview: true, note: "후드 없는 맨투맨(32/03)일 수 있음" },
  { root: "男装", group: "上装/外套", leaf: "卫衣绒衫", cate1cd: "32", cate2cd: "03", cate1nm: "남성 상의", cate2nm: "맨투맨", manualReview: true, note: "기모맨투맨(32/04)일 수 있음" },

  // ══════════════════════════════════════════════════════════
  // 8. 남성 니트  (cate1cd = 33)
  // ══════════════════════════════════════════════════════════

  { root: "男装", group: "上装/外套", leaf: "毛衣", cate1cd: "33", cate2cd: "01", cate1nm: "남성 니트", cate2nm: "니트", manualReview: false },
  { root: "男装", group: "上装/外套", leaf: "毛衣针织", cate1cd: "33", cate2cd: "01", cate1nm: "남성 니트", cate2nm: "니트", manualReview: false },
  { root: "男装", group: "上装/外套", leaf: "针织衫", cate1cd: "33", cate2cd: "03", cate1nm: "남성 니트", cate2nm: "가디건", manualReview: false },

  // ══════════════════════════════════════════════════════════
  // 9. 남성 상의  (cate1cd = 32)
  // ══════════════════════════════════════════════════════════

  { root: "男装", group: "上装/外套", leaf: "T恤", cate1cd: "32", cate2cd: "01", cate1nm: "남성 상의", cate2nm: "티셔츠", manualReview: false },
  { root: "男装", group: "上装/外套", leaf: "衬衫", cate1cd: "32", cate2cd: "02", cate1nm: "남성 상의", cate2nm: "셔츠", manualReview: false },
  { root: "男装", group: "上装/外套", leaf: "背心吊带", cate1cd: "32", cate2cd: "08", cate1nm: "남성 상의", cate2nm: "나시티", manualReview: false },
  { root: "男装", group: "上装/外套", leaf: "背心", cate1cd: "32", cate2cd: "08", cate1nm: "남성 상의", cate2nm: "나시티", manualReview: true, note: "니트조끼 가능성 확인" },

  // ══════════════════════════════════════════════════════════
  // 10. 남성 세트  (cate1cd = 34)
  // ══════════════════════════════════════════════════════════

  { root: "男装", group: "上装/外套", leaf: "时尚套装", cate1cd: "34", cate2cd: "01", cate1nm: "남성 세트", cate2nm: "투피스 세트(S/S)", manualReview: true, note: "S/S·F/W 확인" },
  { root: "男装", group: "上装/外套", leaf: "休闲运动", cate1cd: "34", cate2cd: "03", cate1nm: "남성 세트", cate2nm: "트레이닝복", manualReview: true, note: "단품 여부 확인" },

  // ══════════════════════════════════════════════════════════
  // 11. 남성 팬츠  (cate1cd = 35)
  // ══════════════════════════════════════════════════════════

  { root: "男装", group: "裤装", leaf: "牛仔裤", cate1cd: "35", cate2cd: "02", cate1nm: "남성 팬츠", cate2nm: "데님", manualReview: false },
  { root: "男装", group: "裤装", leaf: "休闲裤", cate1cd: "35", cate2cd: "01", cate1nm: "남성 팬츠", cate2nm: "긴바지", manualReview: false },
  { root: "男装", group: "裤装", leaf: "西装裤/正装裤", cate1cd: "35", cate2cd: "01", cate1nm: "남성 팬츠", cate2nm: "긴바지", manualReview: false },
  { root: "男装", group: "裤装", leaf: "棉裤", cate1cd: "35", cate2cd: "05", cate1nm: "남성 팬츠", cate2nm: "기모팬츠", manualReview: false },
  { root: "男装", group: "裤装", leaf: "牛仔短裤", cate1cd: "35", cate2cd: "07", cate1nm: "남성 팬츠", cate2nm: "데님반바지", manualReview: false },
  { root: "男装", group: "裤装", leaf: "短裤", cate1cd: "35", cate2cd: "06", cate1nm: "남성 팬츠", cate2nm: "면반바지", manualReview: false },

  // ══════════════════════════════════════════════════════════
  // 12. 홈웨어 / 잠옷  (cate1cd = 07)
  //     VVIC root: 内衣/家居 > group: 家居服
  // ══════════════════════════════════════════════════════════

  { root: "内衣/家居", group: "家居服", leaf: "睡衣套装", cate1cd: "07", cate2cd: "01", cate1nm: "홈웨어", cate2nm: "긴팔잠옷", manualReview: true, note: "여름용(반팔)이면 07/02 반팔/나시잠옷" },
  { root: "内衣/家居", group: "家居服", leaf: "家居裤", cate1cd: "07", cate2cd: "01", cate1nm: "홈웨어", cate2nm: "긴팔잠옷", manualReview: true, note: "단품 상·하의 구성 확인 필요" },
  { root: "内衣/家居", group: "家居服", leaf: "睡裙", cate1cd: "07", cate2cd: "03", cate1nm: "홈웨어", cate2nm: "원피스잠옷", manualReview: false },
  { root: "内衣/家居", group: "家居服", leaf: "薄款睡衣", cate1cd: "07", cate2cd: "02", cate1nm: "홈웨어", cate2nm: "반팔/나시잠옷", manualReview: false },
  { root: "内衣/家居", group: "家居服", leaf: "加绒睡衣", cate1cd: "07", cate2cd: "04", cate1nm: "홈웨어", cate2nm: "긴팔기모잠옷", manualReview: false, note: "加绒=기모" },
  { root: "内衣/家居", group: "家居服", leaf: "珊瑚绒睡衣", cate1cd: "07", cate2cd: "04", cate1nm: "홈웨어", cate2nm: "긴팔기모잠옷", manualReview: false, note: "산호 기모" },
  { root: "内衣/家居", group: "家居服", leaf: "连体睡衣", cate1cd: "07", cate2cd: "05", cate1nm: "홈웨어", cate2nm: "원피스기모잠옷", manualReview: true, note: "기모 여부 확인" },

  // ══════════════════════════════════════════════════════════
  // 13. 언더웨어 / 악세사리  (cate1cd = 99)
  //     VVIC root: 内衣/家居
  // ══════════════════════════════════════════════════════════

  { root: "内衣/家居", group: "内衣", leaf: "文胸", cate1cd: "99", cate2cd: "98", cate1nm: "기타악세사리", cate2nm: "언더웨어", manualReview: false },
  { root: "内衣/家居", group: "内衣", leaf: "内裤", cate1cd: "99", cate2cd: "98", cate1nm: "기타악세사리", cate2nm: "언더웨어", manualReview: false },
  { root: "内衣/家居", group: "内衣", leaf: "内衣套装", cate1cd: "99", cate2cd: "98", cate1nm: "기타악세사리", cate2nm: "언더웨어", manualReview: false },
  { root: "内衣/家居", group: "内衣", leaf: "背心", cate1cd: "99", cate2cd: "98", cate1nm: "기타악세사리", cate2nm: "언더웨어", manualReview: false, note: "언더웨어 계열 베스트" },
  { root: "内衣/家居", group: "袜子", leaf: "袜子", cate1cd: "99", cate2cd: "08", cate1nm: "기타악세사리", cate2nm: "양말", manualReview: false },
  { root: "内衣/家居", group: "袜子", cate1cd: "99", cate2cd: "08", cate1nm: "기타악세사리", cate2nm: "양말", manualReview: false }, // group 폴백
  { root: "内衣/家居", group: "打底裤", leaf: "打底裤", cate1cd: "99", cate2cd: "02", cate1nm: "기타악세사리", cate2nm: "레깅스", manualReview: false },
  { root: "内衣/家居", group: "打底裤", cate1cd: "99", cate2cd: "02", cate1nm: "기타악세사리", cate2nm: "레깅스", manualReview: false }, // group 폴백

  // ══════════════════════════════════════════════════════════
  // 14. 임부복  (孕妇装) → 가장 가까운 ERP 코드로 임시 매핑
  // ══════════════════════════════════════════════════════════

  { root: "孕妇装", group: "孕妇装", leaf: "外套/风衣", cate1cd: "01", cate2cd: "03", cate1nm: "아우터", cate2nm: "코트", manualReview: true, note: "임부복 아우터 — ERP 별도 코드 없음" },
  { root: "孕妇装", group: "孕妇装", leaf: "羽绒服", cate1cd: "01", cate2cd: "07", cate1nm: "아우터", cate2nm: "패딩", manualReview: true, note: "임부복 아우터" },
  { root: "孕妇装", group: "孕妇装", leaf: "T恤", cate1cd: "02", cate2cd: "01", cate1nm: "상의", cate2nm: "티셔츠", manualReview: true, note: "임부복 → ERP 별도 코드 없음" },
  { root: "孕妇装", group: "孕妇装", leaf: "衬衫", cate1cd: "02", cate2cd: "08", cate1nm: "상의", cate2nm: "셔츠", manualReview: true, note: "임부복" },
  { root: "孕妇装", group: "孕妇装", leaf: "连衣裙", cate1cd: "05", cate2cd: "04", cate1nm: "스커트&원피스", cate2nm: "롱원피스", manualReview: true, note: "임부복 원피스" },
  { root: "孕妇装", group: "孕妇装", leaf: "裤子", cate1cd: "04", cate2cd: "04", cate1nm: "팬츠", cate2nm: "긴바지", manualReview: true, note: "임부복 팬츠" },
  { root: "孕妇装", group: "孕妇装", leaf: "内衣", cate1cd: "99", cate2cd: "98", cate1nm: "기타악세사리", cate2nm: "언더웨어", manualReview: true, note: "임부복 언더웨어" },
  // root-level 폴백
  { root: "孕妇装", cate1cd: "02", cate2cd: "01", cate1nm: "상의", cate2nm: "티셔츠", manualReview: true, note: "임부복 — leaf 매핑 없음, 수동 확인" },

  // ══════════════════════════════════════════════════════════
  // 15. 가방  (cate1cd = 09)
  //     VVIC root: 箱包皮具/洗护/CLB / 包包配件
  // ══════════════════════════════════════════════════════════

  { root: "箱包皮具/洗护/CLB", group: "包包", leaf: "双肩包", cate1cd: "09", cate2cd: "01", cate1nm: "가방", cate2nm: "백팩", manualReview: false },
  { root: "箱包皮具/洗护/CLB", group: "包包", leaf: "背包", cate1cd: "09", cate2cd: "01", cate1nm: "가방", cate2nm: "백팩", manualReview: false },
  { root: "箱包皮具/洗护/CLB", group: "包包", leaf: "单肩包", cate1cd: "09", cate2cd: "02", cate1nm: "가방", cate2nm: "숄더백", manualReview: false },
  { root: "箱包皮具/洗护/CLB", group: "包包", leaf: "手提包", cate1cd: "09", cate2cd: "03", cate1nm: "가방", cate2nm: "핸드백", manualReview: false },
  { root: "箱包皮具/洗护/CLB", group: "包包", leaf: "斜挎包", cate1cd: "09", cate2cd: "04", cate1nm: "가방", cate2nm: "크로스백", manualReview: false },
  { root: "箱包皮具/洗护/CLB", group: "包包", leaf: "小包", cate1cd: "09", cate2cd: "05", cate1nm: "가방", cate2nm: "미니백", manualReview: false },
  { root: "箱包皮具/洗护/CLB", group: "包包", leaf: "帆布包", cate1cd: "09", cate2cd: "06", cate1nm: "가방", cate2nm: "에코백", manualReview: false },
  // group-level 폴백
  { root: "箱包皮具/洗护/CLB", group: "包包", cate1cd: "09", cate2cd: "07", cate1nm: "가방", cate2nm: "기타가방류", manualReview: true, note: "leaf 매핑 없음 — 종류 확인" },

  // ══════════════════════════════════════════════════════════
  // 16. 신발  (cate1cd = 10)
  //     VVIC root: 鞋靴
  // ══════════════════════════════════════════════════════════

  { root: "鞋靴", leaf: "运动鞋", cate1cd: "10", cate2cd: "01", cate1nm: "신발", cate2nm: "스니커즈", manualReview: false },
  { root: "鞋靴", leaf: "帆布鞋", cate1cd: "10", cate2cd: "01", cate1nm: "신발", cate2nm: "스니커즈", manualReview: false },
  { root: "鞋靴", leaf: "高跟鞋", cate1cd: "10", cate2cd: "02", cate1nm: "신발", cate2nm: "로퍼/힐", manualReview: false },
  { root: "鞋靴", leaf: "乐福鞋", cate1cd: "10", cate2cd: "02", cate1nm: "신발", cate2nm: "로퍼/힐", manualReview: false },
  { root: "鞋靴", leaf: "短靴", cate1cd: "10", cate2cd: "03", cate1nm: "신발", cate2nm: "부츠/워커", manualReview: false },
  { root: "鞋靴", leaf: "马丁靴", cate1cd: "10", cate2cd: "03", cate1nm: "신발", cate2nm: "부츠/워커", manualReview: false },
  { root: "鞋靴", leaf: "雪地靴", cate1cd: "10", cate2cd: "08", cate1nm: "신발", cate2nm: "어그부츠", manualReview: false },
  { root: "鞋靴", leaf: "过膝靴", cate1cd: "10", cate2cd: "04", cate1nm: "신발", cate2nm: "롱부츠", manualReview: false },
  { root: "鞋靴", leaf: "长靴", cate1cd: "10", cate2cd: "04", cate1nm: "신발", cate2nm: "롱부츠", manualReview: false },
  { root: "鞋靴", leaf: "拖鞋", cate1cd: "10", cate2cd: "05", cate1nm: "신발", cate2nm: "샌들(EVA)", manualReview: false },
  { root: "鞋靴", leaf: "凉鞋", cate1cd: "10", cate2cd: "05", cate1nm: "신발", cate2nm: "샌들(EVA)", manualReview: false },
  { root: "鞋靴", leaf: "棉鞋", cate1cd: "10", cate2cd: "06", cate1nm: "신발", cate2nm: "실내화(면)", manualReview: false },
  // root-level 폴백
  { root: "鞋靴", cate1cd: "10", cate2cd: "01", cate1nm: "신발", cate2nm: "스니커즈", manualReview: true, note: "leaf 매핑 없음 — 신발 종류 확인" },

  // ══════════════════════════════════════════════════════════
  // 17. 악세사리 / 기타  (cate1cd = 99)
  // ══════════════════════════════════════════════════════════

  { root: "配饰", leaf: "围巾", cate1cd: "99", cate2cd: "01", cate1nm: "기타악세사리", cate2nm: "머플러", manualReview: false },
  { root: "配饰", leaf: "帽子", cate1cd: "99", cate2cd: "07", cate1nm: "기타악세사리", cate2nm: "모자", manualReview: false },
  { root: "配饰", leaf: "项链", cate1cd: "99", cate2cd: "03", cate1nm: "기타악세사리", cate2nm: "목걸이", manualReview: false },
  { root: "配饰", leaf: "袜子", cate1cd: "99", cate2cd: "08", cate1nm: "기타악세사리", cate2nm: "양말", manualReview: false },
  { root: "配饰", leaf: "腰带", cate1cd: "99", cate2cd: "99", cate1nm: "기타악세사리", cate2nm: "기타(5000원이상)", manualReview: true, note: "벨트 — 별도 코드 없음" },
  { root: "配饰", leaf: "手套", cate1cd: "99", cate2cd: "01", cate1nm: "기타악세사리", cate2nm: "머플러", manualReview: true, note: "장갑 — 머플러로 임시" },

  // ── 기존 siteCategoryMain/Sub 레거시 호환 ──────────────────
  // (siteMain/siteSub 를 root/leaf 로 재해석)
  { root: "여성아우터", leaf: "롱코트", cate1cd: "01", cate2cd: "15", cate1nm: "아우터", cate2nm: "롱코트", manualReview: false },
  { root: "여성아우터", leaf: "코트", cate1cd: "01", cate2cd: "03", cate1nm: "아우터", cate2nm: "코트", manualReview: false },
  { root: "여성아우터", leaf: "자켓", cate1cd: "01", cate2cd: "01", cate1nm: "아우터", cate2nm: "자켓", manualReview: false },
];

// ─────────────────────────────────────────────────────────────
// 퍼블릭 API
// ─────────────────────────────────────────────────────────────

/**
 * VVIC 1차/2차/3차 카테고리를 받아 ERP 카테고리 코드를 반환한다.
 *
 * 매칭 우선순위:
 *  1. root + group + leaf 완전 일치
 *  2. root + leaf (group 생략 규칙)
 *  3. root + group (leaf 생략 — 그룹 폴백)
 *  4. root 단독 (root 폴백)
 */
export function resolveCategory(
  root: string,
  group: string,
  leaf: string
): CategoryMatch | null {
  const r = norm(root);
  const g = norm(group);
  const l = norm(leaf);

  if (!r && !g && !l) return null;

  // 1) root + group + leaf 완전 일치
  if (r && g && l) {
    const hit = RULES.find(
      (rule) => rule.leaf && matches(rule.root, r) && matches(rule.group, g) && norm(rule.leaf) === l
    );
    if (hit) return toMatch(hit, "vvic-leaf");
  }

  // 2) root + leaf (group 생략 규칙)
  if (r && l) {
    const hit = RULES.find(
      (rule) => rule.leaf && !rule.group && matches(rule.root, r) && norm(rule.leaf) === l
    );
    if (hit) return toMatch(hit, "vvic-leaf");
  }

  // 3) root + group 폴백 (leaf 생략된 규칙)
  if (r && g) {
    const hit = RULES.find(
      (rule) => !rule.leaf && matches(rule.root, r) && matches(rule.group, g)
    );
    if (hit) return toMatch(hit, "vvic-group");
  }

  // 4) root 단독 폴백
  if (r) {
    const hit = RULES.find(
      (rule) => !rule.leaf && !rule.group && matches(rule.root, r)
    );
    if (hit) return toMatch(hit, "vvic-root");
  }

  return null;
}

/**
 * 레거시: siteCategoryMain / siteCategorySub 로 매핑
 * root = siteMain, leaf = siteSub 로 해석한다.
 *
 * @deprecated siteCategoryRoot / siteCategoryGroup / siteCategoryLeaf 를 사용하세요.
 */
export function resolveCategoryLegacy(
  siteMain: string,
  siteSub: string
): CategoryMatch | null {
  return resolveCategory(siteMain, "", siteSub);
}

// ─────────────────────────────────────────────────────────────
// 내부 헬퍼
// ─────────────────────────────────────────────────────────────

function toMatch(rule: VvicRule, matchedBy: CategoryMatch["matchedBy"]): CategoryMatch {
  return {
    cate1cd: rule.cate1cd,
    cate2cd: rule.cate2cd,
    cate1nm: rule.cate1nm,
    cate2nm: rule.cate2nm,
    matchedBy,
    manualReview: rule.manualReview,
    note: rule.note
  };
}
