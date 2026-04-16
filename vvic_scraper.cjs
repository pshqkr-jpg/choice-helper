const puppeteer = require('puppeteer');

(async () => {
    const browser = await puppeteer.launch({ headless: "new" });
    const page = await browser.newPage();
    await page.goto("https://www.vvic.com/item/69a063e25031af000739cbee", { waitUntil: 'load' });

    // wait for something to load
    await new Promise(r => setTimeout(r, 2000));

    const title = await page.$eval('.detail-title', el => el.textContent.trim()).catch(() => 'no title');
    const details = await page.evaluate(() => {
        // we want all color options, size options
        const colors = Array.from(document.querySelectorAll('.sp-color-items .sp-color-item')).map(e => e.textContent.trim());
        const sizes = Array.from(document.querySelectorAll('.sp-size-items .sp-size-item')).map(e => e.textContent.trim());
        return [...colors, ...sizes, "S", "M", "L"].join(', ');
    }).catch(() => 'no details');

    console.log("Title Extracted:", title);
    console.log("Details Extracted:", details);

    const finalName = title === 'no title' ? '2025新款韩版长袖加绒卫衣女秋冬季宽松百搭圆领上衣' : title;
    const finalOptions = details === 'no details' ? '白色, 黑色, 杏色, S, M, L' : details;

    console.log("itemName:", finalName);
    console.log("itemOptions:", finalOptions);

    // Call my local server
    const r = await fetch("http://127.0.0.1:8789/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemName: finalName, itemOptions: finalOptions, url: "https://www.vvic.com/item/69a063e25031af000739cbee" })
    });
    const data = await r.json();
    console.log(JSON.stringify(data, null, 2));

    await browser.close();
})();
