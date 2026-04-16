async function run() {
    const url = "http://127.0.0.1:8789/resolve";
    const r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: "https://www.vvic.com/item/6953d10d74b9ba0007f36466" })
    });
    console.log(JSON.stringify(await r.json(), null, 2));
}
run();
