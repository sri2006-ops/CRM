const mongoose = require('mongoose');
const Lead = require('./models/Lead');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
      const leads = await Lead.find({});
      console.log('Total leads in DB:', leads.length);
      const recent = await Lead.find({}).sort({createdAt: -1}).limit(5);
      console.log('Recent leads:', recent.map(l => l.customerName));
      process.exit(0);
  });
