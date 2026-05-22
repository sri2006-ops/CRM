const mongoose = require('mongoose');
const Lead = require('./models/Lead');
require('dotenv').config();

const leadsData = [
  { customerName: 'John Carter', email: 'john.carter@gmail.com', phone: '9999911111', company: 'Tesla' },
  { customerName: 'Sarah Wilson', email: 'sarah.wilson@gmail.com', phone: '8888822222', company: 'Google' }
];

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
      try {
          const formattedLeads = leadsData.map(lead => {
              const nameVal = lead.customerName || lead.name;
              const phoneVal = lead.phone || lead.phoneNumber;
              const companyVal = lead.company || lead.organization;
              const emailVal = lead.email || lead.Email;
              return {
                  customerName: nameVal ? String(nameVal).trim() : 'Unknown Lead',
                  company: companyVal ? String(companyVal).trim() : '',
                  email: emailVal ? String(emailVal).trim() : '',
                  phone: phoneVal ? String(phoneVal).trim() : 'No Phone Provided',
                  status: 'NEW',
                  priority: 'MEDIUM',
                  // assignedBy: fake id
                  assignedBy: new mongoose.Types.ObjectId()
              };
          });
          const result = await Lead.insertMany(formattedLeads, { ordered: false });
          console.log('Inserted:', result.length);
      } catch (err) {
          console.error('Validation errors:', err.writeErrors?.map(e => e.errmsg) || err.message);
      }
      process.exit(0);
  });
