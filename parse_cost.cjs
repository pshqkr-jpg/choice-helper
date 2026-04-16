const fs = require('fs');
const lines = fs.readFileSync('dump.csv', 'utf8').split('\n');
const cats = {};

for (const line of lines) {
    const parts = line.split(',');
    if (parts.length > 8) {
        const c1cd = parts[1].trim();
        if (c1cd === 'cate1cd') continue;

        // There might be quotes for cost like "1,000 "
        let c1nm = parts[3].trim();
        let c2cd = parts[4].trim();
        let c2nm = parts[5].trim();
        let costStr = parts.slice(8).join('');
        let cost = costStr.replace(/[^0-9]/g, '');

        // mapping name to choice helper ERP format
        let newC1cd = parts[2].trim(); // cate1cd in erp? Column 2 is actually cate1cd 

        if (!cats[c1nm]) { cats[c1nm] = { cd: newC1cd, items: [] }; }
        cats[c1nm].items.push(`  * ${c2nm} (cate2cd: "${c2cd}") - 운임 ${cost}원`);
    }
}

for (const [k, v] of Object.entries(cats)) {
    console.log(`- ${k} (cate1cd: "${v.cd}")`);
    console.log(v.items.join("\n"));
}
