async function test() {
    const url = "http://127.0.0.1:8789/resolve";
    const body = {
        itemName: "实拍韩版夏季背心连衣裙新款吊带女打底款弹力修身短款圆领外穿百搭背心上衣",
        itemOptions: "白色, 黑色, 杏色, S, M, L"
    };

    const ts = performance.now();
    const res = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
    });

    const text = await res.text();
    console.log("Response:", text);
    console.log("Time (ms):", performance.now() - ts);
}
test();
