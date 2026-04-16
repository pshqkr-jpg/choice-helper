const puppeteer = require('puppeteer');

(async () => {
    const browser = await puppeteer.launch({ headless: 'new' });
    const page = await browser.newPage();

    // We want to capture all XHR/Fetch requests
    page.on('response', async (response) => {
        const url = response.url();
        if (url.includes('api') || url.includes('apif') || url.includes('.json')) {
            try {
                const type = response.headers()['content-type'] || '';
                if (type.includes('json') || type.includes('text')) {
                    const text = await response.text();
                    console.log('--- URL:', url);
                    console.log('--- RESP:', text.substring(0, 300));
                }
            } catch (e) { }
        }
    });

    console.log('Navigating...');
    await page.goto('https://www.vvic.com/item/69a904693c66fc000770c12f', { waitUntil: 'networkidle2' });
    console.log('Done.');
    await browser.close();
})();
