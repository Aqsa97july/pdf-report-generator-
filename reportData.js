
const { DatabaseSync } = require('node:sqlite');

const db = new DatabaseSync('report.db');

function getReportData() {

    // 1. Total orders and total revenue
    const summary = db.prepare(`
        SELECT
            COUNT(*) AS totalOrders,
            SUM(amount) AS totalRevenue
        FROM orders
    `).get();


    // 2. Top 5 products by revenue
    const topProducts = db.prepare(`
        SELECT
            product,
            SUM(amount) AS revenue
        FROM orders
        GROUP BY product
        ORDER BY revenue DESC
        LIMIT 5
    `).all();


    // 3. Orders per day during the last 7 days
    const dailyOrders = db.prepare(`
        SELECT
            created_at,
            COUNT(*) AS totalOrders
        FROM orders
        WHERE created_at >= date('now', '-6 days')
        GROUP BY created_at
        ORDER BY created_at ASC
    `).all();


    return {
        summary,
        topProducts,
        dailyOrders
    };
}

module.exports = { getReportData, db };
