
const { getReportData, db } = require('./reportData');

const report = getReportData();

console.log(JSON.stringify(report, null, 2));

db.close();
