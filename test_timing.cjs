async function run() {
    // Step 1: VvicItem parser time
    const t1 = Date.now();
    const parserResp = await fetch("http://112.124.62.12:8001/VvicItem.aspx?langtype=CN&bdvcd=23&itemvid=69aa64d85031af00073e49f4");
    const parserText = await parserResp.text();
    const t2 = Date.now();
    console.log(`[1] VvicItem 파서: ${t2 - t1}ms`);

    // Step 2: Full resolve call (parser + OpenAI)
    const t3 = Date.now();
    const r = await fetch("http://127.0.0.1:8789/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: "https://www.vvic.com/item/69aa64d85031af00073e49f4" })
    });
    const data = await r.json();
    const t4 = Date.now();
    console.log(`[2] 전체 /resolve (파서+OpenAI): ${t4 - t3}ms`);
    console.log(`    └─ OpenAI만: 대략 ${(t4 - t3) - (t2 - t1)}ms`);
    console.log(`\n결과:`, JSON.stringify(data.result, null, 2));
}
run();
