const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { getReportData } = require('./reportData');

async function generatePdf() {
    const browser = await chromium.launch();

    try {
        const page = await browser.newPage();

        // Read HTML template
        const html = fs.readFileSync(
            path.join(__dirname, 'templates', 'report.html'),
            'utf8'
        );

        // Get data from SQLite
        const data = getReportData();

        // Load HTML
        await page.setContent(html);

        // Insert database data into HTML
        await page.evaluate((data) => {

            document.getElementById('date').textContent =
                new Date().toLocaleDateString();

            document.getElementById('totalOrders').textContent =
                data.summary.totalOrders;

            document.getElementById('totalRevenue').textContent =
                'Rs. ' + data.summary.totalRevenue.toLocaleString();

            const productsBody =
                document.getElementById('topProducts');

            data.topProducts.forEach(item => {
                const row = document.createElement('tr');

                const productCell = document.createElement('td');
                productCell.textContent = item.product;

                const revenueCell = document.createElement('td');
                revenueCell.textContent =
                    'Rs. ' + item.revenue.toLocaleString();

                row.appendChild(productCell);
                row.appendChild(revenueCell);

                productsBody.appendChild(row);
            });

            const dailyBody =
                document.getElementById('dailyOrders');

            data.dailyOrders.forEach(item => {
                const row = document.createElement('tr');

                const dateCell = document.createElement('td');
                dateCell.textContent = item.created_at;

                const countCell = document.createElement('td');
                countCell.textContent = item.totalOrders;

                row.appendChild(dateCell);
                row.appendChild(countCell);

                dailyBody.appendChild(row);
            });

        }, data);

        // Create reports folder
        const reportsDir = path.join(__dirname, 'reports');

        fs.mkdirSync(reportsDir, { recursive: true });

        // Generate unique filename
        const filePath = path.join(
            reportsDir,
            `report-${Date.now()}.pdf`
        );

        // Generate PDF
        await page.pdf({
            path: filePath,
            format: 'A4',
            printBackground: true
        });

        console.log('PDF generated successfully!');

        // Return generated PDF path
        return filePath;

    } finally {
        await browser.close();
    }
}

// Export function for server.js
module.exports = { generatePdf };