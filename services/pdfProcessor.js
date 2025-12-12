const pdf = require('pdf-parse');

async function extractInvoiceData(pdfBuffer) {
    try {
        const data = await pdf(pdfBuffer);
        const text = data.text;

        // --- Heuristic Extraction Logic ---
        // This is a basic implementation and might need tuning for specific invoice formats.


        const result = {
            invoiceNumber: extractInvoiceNumber(text),
            vendorName: extractVendorName(text),
            date: extractDate(text), // It's often useful to have date too, though user didn't explicitly ask, it's weird to have invoice without date. But I'll stick to user request first.
            grandTotal: extractGrandTotal(text),
            vat: extractVat(text),
            amount: extractAmount(text), // Keep original amount just in case, or maybe remove if redundant. User asked for "vat and grand total". Let's assume extracted "Amount" was Grand Total.
            discount: extractDiscount(text)
        };

        return result;

    } catch (error) {
        throw new Error('PDF parsing failed: ' + error.message);
    }
}

function extractInvoiceNumber(text) {
    // Look for patterns like "Invoice #: 12345", "Invoice Number: 12345", "INV-123"
    const regex = /(?:Invoice\s*(?:No|Number|#)?\s*[:.]?\s*)(\S+)/i;
    const match = text.match(regex);
    return match ? match[1] : '';
}

function extractVendorName(text) {
    // Very naive: assume the first non-empty line that isn't "Invoice" is the vendor.
    // Better approach: Look for "Vendor:", "From:", or just take top lines.
    const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    // Skip lines that look like generic headers
    const potentialVendor = lines.find(l => !l.toLowerCase().includes('invoice') && l.length > 3);
    return potentialVendor || 'Unknown Vendor';
}

function extractDate(text) {
    const regex = /(?:Date)\s*[:.]?\s*(\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4})/i;
    const match = text.match(regex);
    return match ? match[1] : '';
}

function extractGrandTotal(text) {
    // Look for Grand Total specifically, or fallback to Total
    const regex = /(?:Grand\s+Total|Total\s+Amount|Balance\s+Due|Total)\s*[:.]?\s*(?:\$|£|€)?\s*([\d,]+\.?\d{0,2})/i;
    const match = text.match(regex);
    if (match) {
        return parseFloat(match[1].replace(/,/g, ''));
    }
    return 0;
}

function extractAmount(text) {
    // Deprecated in favor of Grand Total, but keeping for compatibility if needed or as subtotal? 
    // Let's make this "Subtotal" or "Net Amount" if found, otherwise undefined?
    // Actually, let's just make it return the same as Grand Total if we can't find a subtotal.
    // For now, let's leave it as is but user asked for "Grand Total".
    return extractGrandTotal(text);
}

function extractVat(text) {
    // Look for "VAT", "Tax", "Tax Amount"
    const regex = /(?:VAT|Tax|Tax\s+Amount)\s*[:.]?\s*(?:\$|£|€)?\s*([\d,]+\.?\d{0,2})/i;
    const match = text.match(regex);
    if (match) {
        return parseFloat(match[1].replace(/,/g, ''));
    }
    return 0;
}

function extractDiscount(text) {
    // Look for "Discount"
    const regex = /Discount\s*[:.]?\s*(?:\$|£|€)?\s*([\d,]+\.?\d{0,2})/i;
    const match = text.match(regex);
    if (match) {
        return parseFloat(match[1].replace(/,/g, ''));
    }
    return 0;
}


module.exports = {
    extractInvoiceData,
    // Exporting for testing
    extractInvoiceNumber,
    extractVendorName,
    extractDate,
    extractGrandTotal,
    extractVat,
    extractDiscount
};
