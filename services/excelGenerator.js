const xlsx = require('xlsx');

function createExcel(data) {
    // data is an array of objects: [{ filename, invoiceNumber, vendorName, amount, discount, error? }]

    // Transform data if needed for better headers

    const formattedData = data.map(item => ({
        "File Name": item.filename,
        "Vendor Name": item.vendorName,
        "Invoice Number": item.invoiceNumber,
        "Date": item.date || "",
        "Grand Total": item.grandTotal || 0,
        "VAT": item.vat || 0,
        "Discount": item.discount || 0,
        "Status": item.error ? `Error: ${item.error}` : "Success"
    }));


    const worksheet = xlsx.utils.json_to_sheet(formattedData);
    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, "Invoices");

    // Write to buffer
    const buffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    return buffer;
}

module.exports = { createExcel };
