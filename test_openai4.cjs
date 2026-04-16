async function run() {
    const url = "http://127.0.0.1:8789/resolve";
    const r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            itemName: "韩系法式甜美温柔圆领收褶抽绳收腰小个子长袖短裙连衣裙",
            itemOptions: "Black, S, M, L"
        })
    });
    console.log(JSON.stringify(await r.json(), null, 2));
}
run();
