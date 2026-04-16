import https from 'https';

function get(url, headers = {}) {
    return new Promise((resolve, reject) => {
        https.get(url, { headers }, (res) => {
            let data = '';
            res.on('data', c => data += c);
            res.on('end', () => resolve({ code: res.statusCode, data }));
        }).on('error', reject);
    });
}

(async () => {
    try {
        const resM = await get('https://m.vvic.com/item/69a904693c66fc000770c12f', {
            'User-Agent': 'Mozilla/5.0 (Linux; Android 10; SM-G981B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/80.0.3987.162 Mobile Safari/537.36'
        });
        console.log('Mobile Site:', resM.code, resM.data.length);
        if (resM.data.includes('女装')) console.log('Found 女装 in Mobile Site');

        // Check if it's SSR or SPA
        const lines = resM.data.split('\n');
        lines.filter(l => l.includes('女装') || l.includes('window.__INITIAL_STATE__')).forEach(l => console.log('M-match:', l.trim().substring(0, 150)));

    } catch (e) {
        console.error(e);
    }
})();
