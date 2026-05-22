const fs = require('fs');
const csv = require('csv-parser');

const leads = [];
fs.createReadStream('test.csv')
    .pipe(csv())
    .on('data', (data) => leads.push(data))
    .on('end', () => console.log('Parsed lines:', leads.length));
