
const express = require('express');
const fs = require('fs');
const { generatePdf } = require('./generatePdf');
const { db } = require('./reportData');

const app = express();

app.use(express.json());

// 1. Health Check API
app.get('/health', (req, res) => {
    res.json({
        status: 'success',
        message: 'PDF Report Generator API is running!'
    });
});

// 2. Generate Report with Same-Day Idempotency
app.post('/reports', async (req, res) => {
    try {
        // Check whether force option is enabled
        const force = req.body?.force === true;

        // Find today's existing report
        const existingReport = db.prepare(`
            SELECT id, path, created_at
            FROM reports
            WHERE date(created_at) = date('now')
            ORDER BY id DESC
            LIMIT 1
        `).get();

        // If today's report exists and force is false
        if (existingReport && !force) {
            return res.status(200).json({
                status: 'success',
                message: "Today's report already exists!",
                reportId: existingReport.id,
                downloadUrl: `/reports/${existingReport.id}/file`
            });
        }

        // Generate a new PDF
        const filePath = await generatePdf();

        // Get current date and time
        const createdAt = new Date().toISOString();

        // Save report details in database
        const result = db.prepare(`
            INSERT INTO reports (path, created_at)
            VALUES (?, ?)
        `).run(filePath, createdAt);

        const reportId = Number(result.lastInsertRowid);

        // Send success response
        res.status(201).json({
            status: 'success',
            message: 'Report generated successfully!',
            reportId: reportId,
            downloadUrl: `/reports/${reportId}/file`
        });

    } catch (error) {
        console.error('Report generation failed:', error);

        res.status(500).json({
            status: 'error',
            message: 'Failed to generate report'
        });
    }
});

// 3. Get Report Details
app.get('/reports/:id', (req, res) => {
    const reportId = Number(req.params.id);

    const report = db.prepare(`
        SELECT id, path, created_at
        FROM reports
        WHERE id = ?
    `).get(reportId);

    if (!report) {
        return res.status(404).json({
            status: 'error',
            message: 'Report not found'
        });
    }

    res.json({
        status: 'success',
        reportId: report.id,
        createdAt: report.created_at,
        downloadUrl: `/reports/${report.id}/file`
    });
});

// 4. Download PDF File
app.get('/reports/:id/file', (req, res) => {
    const reportId = Number(req.params.id);

    const report = db.prepare(`
        SELECT path
        FROM reports
        WHERE id = ?
    `).get(reportId);

    if (!report) {
        return res.status(404).json({
            status: 'error',
            message: 'Report not found'
        });
    }

    if (!fs.existsSync(report.path)) {
        return res.status(404).json({
            status: 'error',
            message: 'PDF file not found'
        });
    }

    res.download(report.path, `report-${reportId}.pdf`);
});

// Start Server
app.listen(3000, () => {
    console.log('Server is running on port 3000');
});
 