
const { DatabaseSync } = require('node:sqlite');

const db = new DatabaseSync('report.db');

const result = db.prepare(
    'SELECT COUNT(*) AS total FROM orders'
).get();

console.log('Total orders:', result.total);

db.close();
