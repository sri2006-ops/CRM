const mongoose = require('mongoose');
const Lead = require('./models/Lead');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
      await Lead.updateMany({}, { 
          $set: { requirementdocumentlink: 'https://docs.google.com/document/d/example-demo-link' }
      });
      console.log('Successfully added dummy links to all existing leads!');
      process.exit(0);
  });
