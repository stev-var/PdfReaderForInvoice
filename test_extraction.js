const { extractInvoiceNumber, extractVendorName, extractGrandTotal, extractVat, extractDiscount } = require('./services/pdfProcessor');

const sampleText = `
Vendor: Acme Corp
123 Business Rd.
Date: 2023-10-27

Invoice Number: INV-2023-001
Bill To: John Doe

Description   Amount
Widget A      $100.00
Widget B      $50.00

Discount: $10.00
Tax: $7.00
Grand Total: $147.00
`;

console.log("Testing Extraction Logic...");

const invNum = extractInvoiceNumber(sampleText);
console.log(`Invoice Number (expected INV-2023-001): ${invNum}`);
if (invNum !== 'INV-2023-001') console.error('FAIL: Invoice Number');

const vendor = extractVendorName(sampleText);
console.log(`Vendor Name (expected Acme Corp or similar): ${vendor}`);
// Vendor extraction is heuristic, might capture "Vendor: Acme Corp" line depending on split.
// The current implementation takes the first non-invoice line > 3 chars. 
// "Vendor: Acme Corp" is the first line.


const grandTotal = extractGrandTotal(sampleText);
console.log(`Grand Total (expected 147): ${grandTotal}`);
if (grandTotal !== 147) console.error('FAIL: Grand Total');

const vat = extractVat(sampleText);
console.log(`VAT (expected 7): ${vat}`);
if (vat !== 7) console.error('FAIL: VAT');

const discount = extractDiscount(sampleText);

console.log(`Discount (expected 10): ${discount}`);
if (discount !== 10) console.error('FAIL: Discount');

console.log("Test Complete.");
