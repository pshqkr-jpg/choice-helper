import type { Env, CategoryMatch } from "./types";
import type { TenantConfig } from "./tenant";

// tenant별 캐시 이름 저장
const cacheMap = new Map<string, string>();

async function getOrCreateCache(apiKey: string, tenant: TenantConfig): Promise<string | null> {
    const existing = cacheMap.get(tenant.bdvcd);
    if (existing) {
        // 캐시가 아직 유효한지 확인
        const checkResp = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/${existing}?key=${apiKey}`
        );
        if (checkResp.ok) return existing;
        cacheMap.delete(tenant.bdvcd);
    }

    const systemPrompt = buildSystemPrompt(tenant);
    const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/cachedContents?key=${apiKey}`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                model: "models/gemini-3.1-flash-lite-preview",
                displayName: `choice-helper-${tenant.bdvcd}`,
                systemInstruction: { parts: [{ text: systemPrompt }] },
                ttl: "86400s"
            })
        }
    );

    if (!resp.ok) {
        console.error("캐시 생성 실패:", await resp.text());
        return null;
    }

    const data = (await resp.json()) as any;
    const cacheName = data.name;
    cacheMap.set(tenant.bdvcd, cacheName);
    console.log(`캐시 생성 완료: ${cacheName} (bdvcd: ${tenant.bdvcd})`);
    return cacheName;
}

function buildSystemPrompt(tenant: TenantConfig): string {
    return `중국어 상품명+옵션을 한국어로 번역 후 아래 카테고리로 분류하세요.

[분류 절차]
1) 상품명의 중국어 단어를 정확히 한국어로 번역하세요.
2) 번역된 키워드만 보고 카테고리를 판단하세요.

[카테고리 및 물류비 기준표]
${tenant.logisticsTable}

[판단 규칙]
1. "기모/加绒" → 반드시 기모 카테고리 선택 (물류비 차이 큼)
2. 세트 VS 단품 (옵션명 기준, 상품명 무시). 옵션의 구분자는 "/"입니다:
   - 옵션 텍스트 어디에든 의류명(상의/하의/바지/치마/원피스/가디건/조끼/코트/裙/裤/上衣/外套/开衫 등)이 포함되어 있으면 → 무조건 투피스 단품. 쓰리피스도 투피스 단품. 옵션값이 1개든 여러 개든 상관없이 텍스트 내용만 보세요.
   - 예: 옵션 "상의/스커트" → "상의", "스커트"가 의류명이므로 투피스 단품. 세트가 아님.
   - 예: 옵션 "3728绿色密边开衫/3696香草吊带裙" → "开衫", "裙"이 있으므로 투피스 단품.
   - 옵션 텍스트에 의류명이 전혀 없고 색상/사이즈만이면 → 메인 아이템 기준 단일 카테고리.
3. "牛仔" → 반드시 데님 카테고리: 牛仔+긴바지→데님(04-03), 牛仔+短裤/七分裤→데님숏팬츠(04-01), 牛仔+裙→데님스커트(05-05), 牛仔+连衣裙→데님원피스(05-11)
4. 드레스 카테고리는 웨딩드레스(婚纱)만 해당. 晚礼服/파티드레스는 원피스로.
5. 원피스 길이: "短裙/mini/迷你"가 없으면 롱원피스. "短袖"는 소매 길이이므로 무관.
6. 이미지 제공 시, 이미지와 상품명이 충돌하면 이미지를 우선하세요. 예: 상품명에 "两件套"가 있어도 이미지가 원피스 한 벌이면 원피스로 분류.
7. 불확실하면 manualReview: true, note에 이유 기재.

아래 JSON만 출력하세요.
{"cate1cd":"","cate2cd":"","manualReview":false,"note":""}`;
}

async function buildUserParts(userPrompt: string, thumbnailUrl?: string): Promise<any[]> {
    const parts: any[] = [];
    if (thumbnailUrl) {
        const imgStart = Date.now();
        try {
            const imgUrl = thumbnailUrl + "_400x400.jpg";
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 1000);
            const imgResp = await fetch(imgUrl, { signal: controller.signal });
            clearTimeout(timer);
            if (imgResp.ok) {
                const buf = await imgResp.arrayBuffer();
                const bytes = new Uint8Array(buf);
                let binary = "";
                for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
                const base64 = btoa(binary);
                parts.push({ inline_data: { mime_type: "image/jpeg", data: base64 } });
            }
            console.log(`이미지 다운로드: ${((Date.now() - imgStart) / 1000).toFixed(2)}s`);
        } catch (e) {
            console.warn(`이미지 다운로드 실패 (${((Date.now() - imgStart) / 1000).toFixed(2)}s):`, e);
        }
    }
    parts.push({ text: userPrompt });
    return parts;
}

export async function predictCategoryWithOpenAI(
    itemName: string,
    itemOptions: string | undefined,
    thumbnailUrl: string | undefined,
    tenant: TenantConfig,
    env: Env
): Promise<CategoryMatch | null> {
    const apiKey = env[tenant.geminiEnvKey];
    if (!apiKey) {
        throw new Error(`Gemini API 키가 설정되지 않았습니다. (env: ${tenant.geminiEnvKey}, bdvcd: ${tenant.bdvcd})`);
    }

    const userPrompt = `
상품명: ${itemName}
옵션: ${itemOptions ?? "없음"}
`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite-preview:generateContent?key=${apiKey}`;

    // 캐시 사용 (현재 비활성화 — 유료 요금제 필요)
    // const cacheName = await getOrCreateCache(apiKey, tenant);
    const cacheName = null;
    const requestBody: any = {
        contents: [{
            role: "user",
            parts: await buildUserParts(userPrompt, thumbnailUrl)
        }],
        generationConfig: {
            responseMimeType: "application/json",
            temperature: 1.0
        }
    };

    if (cacheName) {
        requestBody.cachedContent = cacheName;
    } else {
        // 캐시 실패 시 기존 방식으로 폴백
        requestBody.system_instruction = { parts: [{ text: buildSystemPrompt(tenant) }] };
    }

    const body = JSON.stringify(requestBody);

    const MAX_RETRIES = 3;
    const TIMEOUT_MS = 5000;
    let resp: Response | null = null;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        const startTime = Date.now();
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
        try {
            resp = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body,
                signal: controller.signal
            });
            clearTimeout(timer);
            const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
            console.log(`Gemini 응답시간: ${elapsed}s (시도 ${attempt}/${MAX_RETRIES})`);
            break;
        } catch (e: any) {
            clearTimeout(timer);
            const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
            if (e.name === "AbortError") {
                console.warn(`Gemini 타임아웃 ${elapsed}s (시도 ${attempt}/${MAX_RETRIES})`);
                if (attempt === MAX_RETRIES) throw new Error("Gemini 응답 타임아웃 (3회 재시도 실패)");
            } else {
                throw e;
            }
        }
    }

    if (!resp) throw new Error("Gemini 요청 실패");

    if (!resp.ok) {
        const errText = await resp.text();
        console.error("Gemini Error HTTP Response:", errText);
        throw new Error(`Gemini API Error ${resp.status}: ${errText}`);
    }

    const data = (await resp.json()) as any;
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!content) return null;

    try {
        let cleaned = content.trim();
        if (cleaned.startsWith("\`\`\`json")) {
            cleaned = cleaned.replace(/^\`\`\`json/, "").replace(/\`\`\`$/, "").trim();
        } else if (cleaned.startsWith("\`\`\`")) {
            cleaned = cleaned.replace(/^\`\`\`/, "").replace(/\`\`\`$/, "").trim();
        }
        const parsed = JSON.parse(cleaned);
        if (parsed.cate1cd && parsed.cate2cd) {
            return {
                cate1cd: parsed.cate1cd,
                cate2cd: parsed.cate2cd,
                manualReview: Boolean(parsed.manualReview),
                note: parsed.note || undefined
            } as CategoryMatch;
        }
        return null;
    } catch (e) {
        console.error("Failed to parse Gemini response:", content);
        return null;
    }
}
