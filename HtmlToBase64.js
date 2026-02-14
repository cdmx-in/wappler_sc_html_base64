const puppeteer = require('puppeteer');

exports.ConvertToBase64 = async function (options) {
    options = this.parse(options);

    const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox', '--single-process', '--no-zygote'] });
    const page = await browser.newPage();

    if (options.dataSource == 'HTML') {
        var html = '<style>body { padding: 0 !important; margin: 0 !important}</style>' + options.bodyHTML;
        await page.setContent(html, {
            waitUntil: 'networkidle2'
        });
    } else if (options.dataSource == 'URL') {
        await page.goto(options.bodyURL, {
            waitUntil: 'networkidle2'
        });
    }

    // Hack to allow web fonts to load correctly
    await page.screenshot();

    // Generate PDF content as a buffer
    const pdfData = await page.pdf({
        printBackground: true,
        landscape: options.orientation === 'L' ? true : false,
        format: options.paperSize,
        margin: {
          top: '0.2in',
          bottom: '0.4in',
          left: '0.2in',
          right: '0.2in'
        },
        displayHeaderFooter: options.showPageNo||false,
        footerTemplate: `<div style="font-size:10px; text-align:right; width:90%; margin-top:20px;">
        Pg. No. <span class="pageNumber"></span>/<span class="totalPages"></span>
        </div>`
    });

    await browser.close();

    const pdfArray = Object.values(pdfData);
    let pdfBuffer = Buffer.from(pdfArray);

    // Convert the PDF buffer to a base64 encoded string
    const pdfBase64 = pdfBuffer.toString('base64');

    return pdfBase64;
}
