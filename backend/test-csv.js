const fs = require('fs');
const csv = require('csv-parser');

const leads = [];
fs.createReadStream('test.csv')
    .pipe(csv())
    .on('data', (data) => {
        const nameVal = data.customerName || data.name || data.CustomerName || data.Name || data['Customer Name'];
        console.log('Raw keys:', Object.keys(data));
        console.log('Extracted name:', nameVal);
        leads.push(data);
    })
    .on('end', () => console.log('Total:', leads.length));
