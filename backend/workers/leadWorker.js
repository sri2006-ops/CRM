const { Worker } = require('bullmq');
const Lead = require('../models/Lead');
const { connection } = require('../utils/queue');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const worker = new Worker('leadQueue', async job => {
  if (job.name === 'importLeads') {
    const { leads, assignedBy } = job.data;
    console.log(`Processing ${leads.length} leads in background...`);
    
    try {
      const formattedLeads = leads.map(lead => ({
        customerName: lead.customerName || lead.name || 'Unknown',
        company: lead.company || lead.organization || '',
        email: lead.email || '',
        phone: lead.phone || lead.phoneNumber || '',
        status: lead.status || 'NEW',
        priority: lead.priority ? lead.priority.toUpperCase() : 'MEDIUM',
        assignedBy: assignedBy
      }));

      // Bulk write
      await Lead.insertMany(formattedLeads);
      console.log(`Successfully imported ${leads.length} leads!`);
    } catch (error) {
      console.error('Bulk import failed:', error);
      throw error;
    }
  }
}, { connection });

worker.on('completed', job => {
  console.log(`Job ${job.id} completed!`);
});

worker.on('failed', (job, err) => {
  console.log(`Job ${job.id} failed with ${err.message}`);
});

console.log('Lead Worker is running and listening to queue...');
