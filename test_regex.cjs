async function run() {
    const itemVid = "695ca6a974b9ba0007f59632";
    const parserUrl = `http://112.124.62.12:8001/VvicItem.aspx?langtype=CN&bdvcd=23&itemvid=${encodeURIComponent(itemVid)}`;
    const resp = await fetch(parserUrl);
    const text = await resp.text();
    console.log("Raw text length:", text.length);

    let itemName = "";
    const nameMatch = text.match(/Item name:\s*([^|]*)/);
    console.log("nameMatch:", nameMatch);
    if (nameMatch && nameMatch[1]) itemName = nameMatch[1].replace(/[\r\n]+/g, " ").trim();
    console.log("itemName extracted:", itemName);
}
run();
