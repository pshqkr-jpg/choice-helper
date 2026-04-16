async function run() {
    const r = await fetch("http://127.0.0.1:8789/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            url: "https://www.vvic.com/item/69aa64d85031af00073e49f4"
        })
    });
    console.log(JSON.stringify(await r.json(), null, 2));
}
run();
