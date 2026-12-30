// Erzeugt das Lebenslauf-PDF aus lebenslauf.html: npm run cv [-- zieldatei.pdf]
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('@playwright/test');

const root = path.join(__dirname, '..');
const target = path.resolve(process.argv[2] || path.join(root, 'build', 'CV_BroexkesC.pdf'));
const preinstalled = process.env.PW_CHROMIUM_PATH || '/opt/pw-browsers/chromium';

(async () => {
    const browser = await chromium.launch(fs.existsSync(preinstalled) ? { executablePath: preinstalled } : {});
    try {
        const page = await browser.newPage();
        const errors = [];
        page.on('pageerror', (err) => errors.push(err.message));
        await page.goto(pathToFileURL(path.join(root, 'lebenslauf.html')).href);
        await page.evaluate(() => document.fonts.ready);
        if (errors.length) throw new Error(`Lebenslauf fehlerhaft: ${errors.join('; ')}`);
        fs.mkdirSync(path.dirname(target), { recursive: true });
        await page.pdf({
            path: target,
            preferCSSPageSize: true,
            tagged: true,
            displayHeaderFooter: true,
            headerTemplate: '<span></span>',
            footerTemplate: '<div style="width:100%;padding:0 18mm;font:7pt Inter,Arial,sans-serif;color:#4a5c54;text-align:right">Christoph Bröxkes · Seite <span class="pageNumber"></span> von <span class="totalPages"></span></div>'
        });
        console.log(`PDF erstellt: ${target}`);
    } finally {
        await browser.close();
    }
})().catch((err) => { console.error(err.message); process.exit(1); });
