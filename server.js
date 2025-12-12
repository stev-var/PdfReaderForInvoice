const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const pdfProcessor = require('./services/pdfProcessor');
const excelGenerator = require('./services/excelGenerator');

const app = express();
const PORT = 3006;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Configure Multer for PDF uploads
const upload = multer({
    storage: multer.memoryStorage(),
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/pdf') {
            cb(null, true);
        } else {
            cb(new Error('Only PDF files are allowed!'), false);
        }
    }
});

// Serve a simple frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Handle multiple PDF uploads
app.post('/upload', upload.array('invoices', 20), async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).send('No files uploaded.');
        }

        console.log(`Processing ${req.files.length} files...`);
        const extractedData = [];

        for (const file of req.files) {
            try {
                const data = await pdfProcessor.extractInvoiceData(file.buffer);
                extractedData.push({
                    filename: file.originalname,
                    ...data
                });
            } catch (err) {
                console.error(`Error processing file ${file.originalname}:`, err);
                extractedData.push({
                    filename: file.originalname,
                    error: "Failed to process PDF"
                });
            }
        }

        // Generate Excel file
        const workbookBuffer = excelGenerator.createExcel(extractedData);

        // Send file to client
        res.setHeader('Content-DISPOSITION', 'attachment; filename="invoices_processed.xlsx"');
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.send(workbookBuffer);

    } catch (error) {
        console.error('Server error:', error);
        res.status(500).send('Internal Server Error');
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
