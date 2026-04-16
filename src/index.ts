import { predictCategoryWithOpenAI } from "./openai";
import { getTenant, allowedBdvcds } from "./tenant";
import type { Env, ResolvePayload } from "./types";

function json(data: unknown, init?: ResponseInit): Response {
  return new Response(JSON.stringify(data, null, 2), {
    ...init,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": "*",
      ...(init?.headers ?? {})
    }
  });
}

function badRequest(message: string): Response {
  return json({ ok: false, error: message }, { status: 400 });
}

async function readPayload(request: Request): Promise<ResolvePayload> {
  if (request.method === "GET") {
    const { searchParams } = new URL(request.url);
    return {
      bdvcd: searchParams.get("bdvcd") ?? undefined,
      itemName: searchParams.get("itemName") ?? undefined,
      itemOptions: searchParams.get("itemOptions") ?? undefined,
      thumbnailUrl: searchParams.get("thumbnailUrl") ?? undefined
    };
  }
  return await request.json() as ResolvePayload;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: { "access-control-allow-origin": "*", "access-control-allow-methods": "GET,POST,OPTIONS", "access-control-allow-headers": "content-type" }
      });
    }

    const totalStart = Date.now();
    try {
      const payload = await readPayload(request);

      const bdvcd = (payload.bdvcd ?? "").trim();
      if (!bdvcd) {
        return badRequest("bdvcd 파라미터가 필요합니다.");
      }
      const tenant = getTenant(bdvcd);
      if (!tenant) {
        return json(
          { ok: false, error: `허가되지 않은 bdvcd입니다: ${bdvcd}`, allowed: allowedBdvcds() },
          { status: 403 }
        );
      }

      const itemName = (payload.itemName ?? "").trim();
      if (!itemName) {
        return badRequest("itemName 파라미터가 필요합니다.");
      }

      const thumbnail = tenant.useImage ? payload.thumbnailUrl : undefined;
      const result = await predictCategoryWithOpenAI(itemName, payload.itemOptions, thumbnail, tenant, env);

      if (!result) {
        return json(
          { ok: false, error: "AI 분류에 실패했습니다." },
          { status: 500 }
        );
      }

      console.log(`총 응답시간: ${((Date.now() - totalStart) / 1000).toFixed(2)}s`);
      return json({
        ok: true,
        result: {
          cate1cd: result.cate1cd,
          cate2cd: result.cate2cd,
          manualReview: result.manualReview,
          note: result.note || undefined
        }
      });

    } catch (error) {
      return json(
        { ok: false, error: error instanceof Error ? error.message : "Unknown error" },
        { status: 500 }
      );
    }
  }
};
