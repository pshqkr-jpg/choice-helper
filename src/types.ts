/** 환경 변수 및 바인딩 */
export interface Env {
    OPENAI_API_KEY?: string;
    GEMINI_API_KEY?: string;
    /** bdvcd별 추가 Gemini 키: GEMINI_API_KEY_42 등 */
    [key: string]: string | undefined;
}

/** ERP 카테고리 매핑 결과 */
export type CategoryMatch = {
    /** ERP 대분류 코드 (예: "01") */
    cate1cd: string;
    /** ERP 소분류 코드 (예: "03") */
    cate2cd: string;
    /** true이면 사람이 최종 확인 필요 */
    manualReview: boolean;
    /** 수동 확인이 필요한 이유 또는 참고 */
    note?: string;
};

/** /resolve 엔드포인트 입력 페이로드 */
export type ResolvePayload = {
    /** 업체 구분 코드 (예: "23") — 허가된 값만 처리 */
    bdvcd?: string;
    /** 상품명 (중국어) */
    itemName?: string;
    /** 상품 옵션 (색상, 사이즈 등) */
    itemOptions?: string;
    /** 상품 썸네일 이미지 URL */
    thumbnailUrl?: string;
};
