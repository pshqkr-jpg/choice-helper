const url = "https://www.vvic.com/item/69afb4b15031af0007414f73";
fetch("https://choice-helper.pshqkr.workers.dev/resolve", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url })
}).then(r => r.json()).then(d => console.log(JSON.stringify(d, null, 2)));
