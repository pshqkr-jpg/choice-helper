async function run() {
    const apiKey = "AIzaSyBee5rTT60iauigpMeuadsy4aNWtQHO3OI";
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
    const res = await fetch(url);
    const data = await res.json();
    const models = data.models.map(m => m.name).filter(n => n.includes("3") || n.includes("flash"));
    console.log(models);
}
run();
