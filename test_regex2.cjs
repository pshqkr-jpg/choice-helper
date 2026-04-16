async function run() {
    const itemVid = "695ca6a974b9ba0007f59632";
    const parserUrl = `http://112.124.62.12:8001/VvicItem.aspx?langtype=CN&bdvcd=23&itemvid=${encodeURIComponent(itemVid)}`;
    const resp = await fetch(parserUrl);
    const text = await resp.text();
    const idx = text.indexOf("Item name:");
    console.log(text.substring(idx, idx + 100));
}
run();
