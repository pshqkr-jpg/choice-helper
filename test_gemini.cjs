async function run() {
    const apiKey = "AIzaSyBee5rTT60iauigpMeuadsy4aNWtQHO3OI";
    const model = "gemini-3.1-flash-lite-preview-0303"; // 2026-03 release of 3.1 flash lite preview
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            contents: [{ parts: [{ text: "Hello" }] }]
        })
    });
    console.log(res.status);
    console.log(await res.text());
}
run();
