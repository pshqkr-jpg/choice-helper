const items = [
    { vid: "695cbd39c71e2c0006e492a1", memo: "가디건/스웨트셔츠 (기모라벨링 확인)" },
    { vid: "6953d10d74b9ba0007f36466", memo: "미니원피스 (短裙连衣裙 - 롱원피스 오분류 여부)" },
    { vid: "694a236774b9ba0007f07bab", memo: "도트 투피스 세트" },
    { vid: "69b0064290a91a000776d243", memo: "레이스 원피스+가디건 (투피스 단품)" },
    { vid: "69aa64d85031af00073e49f4", memo: "끈원피스+조끼 (투피스 단품)" },
];

async function test(item) {
    try {
        const t = Date.now();
        const r = await fetch("http://127.0.0.1:8789/resolve", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: `https://www.vvic.com/item/${item.vid}` })
        });
        const data = await r.json();
        const ms = Date.now() - t;
        const res = data.result;
        console.log(`\n[${item.memo}]`);
        console.log(`  ${ms}ms | ${res?.cate1nm} > ${res?.cate2nm} | manualReview: ${res?.manualReview}`);
        if (res?.translatedItemName) console.log(`  번역: ${res.translatedItemName}`);
        if (res?.note) console.log(`  note: ${res.note}`);
    } catch (err) {
        console.error(`Error on ${item.memo}:`, err.message);
    }
}

(async () => {
    for (const item of items) {
        await test(item);
    }
})();
