
const { DatabaseSync } = require('node:sqlite');

const db = new DatabaseSync('report.db');

const products = [
    'Laptop',
    'Mouse',
    'Keyboard',
    'Monitor',
    'Headphones'
];

const insertOrder = db.prepare(`
    INSERT INTO orders (customer, product, amount, created_at)
    VALUES (?, ?, ?, ?)
`);

// Remove old sample orders before seeding
db.exec('DELETE FROM orders');

for (let i = 1; i <= 200; i++) {
    const customer = `Customer ${i}`;

    const product = products[
        Math.floor(Math.random() * products.length)
    ];

    const amount = Math.floor(Math.random() * 900) + 100;

    const daysAgo = Math.floor(Math.random() * 7);

    const date = new Date();
    date.setDate(date.getDate() - daysAgo);

    const createdAt = date.toISOString().split('T')[0];

    insertOrder.run(customer, product, amount, createdAt);
}

console.log('Successfully inserted 200 orders!');

db.close();
