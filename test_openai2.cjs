async function run() {
    const r = await fetch("http://127.0.0.1:8789/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            itemName: "实拍韩版夏装新款吊带女基础款弹力修身短款圆领外穿百搭背心上衣",
            itemOptions: "白色, 黑色, 杏色, S, M, L"
        })
    });
    console.log(await r.json());
}
run();
