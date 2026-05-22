const Lead = require('../models/Lead');
const Activity = require('../models/Activity');
const User = require('../models/User');

// @desc    Create a new lead
// @route   POST /api/leads
// @access  Private (CEO, Manager)
exports.createLead = async (req, res) => {
    try {
        const lead = await Lead.create({
            ...req.body,
            assignedBy: req.user._id
        });

        // Log Activity
        await Activity.create({
            userId: req.user._id,
            action: 'LEAD_CREATED',
            targetLead: lead._id,
            details: `Created lead for ${lead.customerName}`
        });

        res.status(201).json(lead);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get all leads with filtering
// @route   GET /api/leads
// @access  Private
exports.getLeads = async (req, res) => {
    try {
        let query = {};

        // Role-based filtering
        if (req.user.role === 'SALESPERSON') {
            query.assignedTo = req.user._id;
        }

        // Apply filters from query params
        if (req.query.status) query.status = req.query.status;
        if (req.query.priority) query.priority = req.query.priority;

        const leads = await Lead.find(query)
            .populate('assignedTo', 'name email')
            .populate('assignedBy', 'name email')
            .sort({ createdAt: -1 });

        res.json(leads);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single lead details
// @route   GET /api/leads/:id
// @access  Private
exports.getLeadById = async (req, res) => {
    try {
        console.log('GET Lead Request received for ID:', req.params.id);
        const lead = await Lead.findById(req.params.id)
            .populate('assignedTo', 'name email')
            .populate('assignedBy', 'name email')
            .populate('notes.author', 'name profileImage');

        if (!lead) return res.status(404).json({ message: 'Lead not found' });

        // Authorization check
        const assignedTo = lead.assignedTo?._id || lead.assignedTo;
        if (req.user.role === 'SALESPERSON' && assignedTo && !req.user._id.equals(assignedTo)) {
            return res.status(403).json({ message: 'Not authorized to view this lead' });
        }

        res.json(lead);
    } catch (error) {
        console.error('Fetch Lead Error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update lead status/details
// @route   PUT /api/leads/:id
// @access  Private
exports.updateLead = async (req, res) => {
    try {
        const lead = await Lead.findById(req.params.id);

        if (!lead) return res.status(404).json({ message: 'Lead not found' });

        // Update lead
        const updatedLead = await Lead.findByIdAndUpdate(
            req.params.id,
            { ...req.body, updatedAt: Date.now() },
            { new: true }
        );

        // Log Activity if status changed
        if (req.body.status && req.body.status !== lead.status) {
            await Activity.create({
                userId: req.user._id,
                action: 'STATUS_CHANGED',
                targetLead: lead._id,
                details: `Status changed from ${lead.status} to ${req.body.status}`
            });
        }

        // Log Activity if deadline changed
        if (req.body.deadline && String(req.body.deadline) !== String(lead.deadline)) {
            await Activity.create({
                userId: req.user._id,
                action: 'DEADLINE_SET',
                targetLead: lead._id,
                details: `Deadline set to: ${new Date(req.body.deadline).toLocaleDateString()}`
            });
        }

        // Log Activity if document uploaded
        if (req.body.requirementsDocument && (!lead.requirementsDocument || req.body.requirementsDocument.fileName !== lead.requirementsDocument.fileName)) {
            await Activity.create({
                userId: req.user._id,
                action: 'DOCUMENT_UPLOADED',
                targetLead: lead._id,
                details: `Uploaded requirements document: ${req.body.requirementsDocument.fileName}`
            });
        }

        res.json(updatedLead);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Assign lead to salesperson
// @route   PUT /api/leads/:id/assign
// @access  Private (CEO, Manager)
exports.assignLead = async (req, res) => {
    try {
        const { assignedTo } = req.body;
        const lead = await Lead.findById(req.params.id);

        if (!lead) return res.status(404).json({ message: 'Lead not found' });

        lead.assignedTo = assignedTo;
        lead.assignedBy = req.user._id;
        lead.updatedAt = Date.now();
        await lead.save();

        // Fetch user name for activity log
        const user = await User.findById(assignedTo);
        const userName = user ? user.name : assignedTo;

        // Log Activity
        await Activity.create({
            userId: req.user._id,
            action: 'LEAD_ASSIGNED',
            targetLead: lead._id,
            details: `Assigned lead to: ${userName}`
        });

        res.json(lead);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Add note to lead
// @route   POST /api/leads/:id/notes
// @access  Private
exports.addNote = async (req, res) => {
    try {
        const { text } = req.body;
        const lead = await Lead.findById(req.params.id);

        if (!lead) return res.status(404).json({ message: 'Lead not found' });

        lead.notes.push({
            text,
            author: req.user._id,
            date: Date.now()
        });

        await lead.save();
        res.status(201).json(lead.notes[lead.notes.length - 1]);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Delete lead
// @route   DELETE /api/leads/:id
// @access  Private (CEO, Manager)
exports.deleteLead = async (req, res) => {
    try {
        const lead = await Lead.findById(req.params.id);
        if (!lead) return res.status(404).json({ message: 'Lead not found' });

        const customerName = lead.customerName;
        await Lead.findByIdAndDelete(req.params.id);
        
        // Log Activity
        try {
            if (req.user) {
                await Activity.create({
                    userId: req.user._id,
                    action: 'LEAD_DELETED',
                    details: `Deleted lead: ${customerName}`
                });
            }
        } catch (actError) {
            console.error('Activity Log Error:', actError);
            // Don't fail the whole request if activity log fails
        }

        res.json({ message: 'Lead removed successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server error during deletion' });
    }
};

const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');
const xlsx = require('xlsx');

// @desc    Import leads via CSV or Excel (Native Async)
// @route   POST /api/leads/import
// @access  Private (CEO, Manager)
exports.importLeads = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'Please upload a CSV or Excel file' });
        }

        const ext = path.extname(req.file.originalname).toLowerCase();
        let leads = [];

        const processBackground = (leadsData) => {
            fs.unlinkSync(req.file.path); // remove temp file
            
            if (leadsData.length === 0) {
                return res.status(400).json({ message: 'Uploaded file is empty' });
            }

            // Immediately respond to the user
            res.json({ 
                message: `Successfully queued ${leadsData.length} leads for import. They will appear in the dashboard shortly.` 
            });

            // Process leads asynchronously in the background
            setTimeout(async () => {
                try {
                    console.log(`Processing ${leadsData.length} leads in background...`);
                    if (leadsData.length > 0) {
                        console.log('First lead keys:', Object.keys(leadsData[0]));
                        console.log('First lead data:', leadsData[0]);
                    }
                    const formattedLeads = leadsData.map(lead => {
                        const keys = Object.keys(lead);
                        const vals = Object.values(lead);

                        let nameVal = lead.customerName || lead.name || lead.CustomerName || lead.Name || lead['Customer Name'];
                        let phoneVal = lead.phone || lead.phoneNumber || lead.Phone || lead.PhoneNumber || lead['Phone Number'];
                        let companyVal = lead.company || lead.organization || lead.Company || lead.Organization;
                        let emailVal = lead.email || lead.Email || lead['Email Address'];
                        let linkVal = lead.requirementdocumentlink || lead.requirementsLink || lead.requirementsDocument || lead.link || lead.document || lead['Requirements Document'] || lead['Requirements Link'];
                        
                        // Extreme Fallback: If no name found, assume the first column is the name
                        if (!nameVal && keys.length > 0) {
                            nameVal = vals[0];
                        }

                        // Regex Fallback: Scan all values for emails, phone numbers, and URLs if missing
                        vals.forEach(v => {
                            const str = String(v).trim();
                            if (!emailVal && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str)) emailVal = str;
                            // Match 7-15 digits, allowing +, -, spaces, ()
                            if (!phoneVal && /^[\d\+\-\(\) ]{7,15}$/.test(str) && /\d{7}/.test(str)) phoneVal = str;
                            // Match URLs (http/https/www)
                            if (!linkVal && /^(https?:\/\/|www\.)[^\s]+$/.test(str)) linkVal = str;
                        });

                        const priorityVal = lead.priority || lead.Priority || 'MEDIUM';

                        return {
                            customerName: nameVal ? String(nameVal).trim() : 'Unknown Lead',
                            company: companyVal ? String(companyVal).trim() : '',
                            email: emailVal ? String(emailVal).trim() : '',
                            phone: phoneVal ? String(phoneVal).trim() : 'No Phone Provided',
                            requirementdocumentlink: linkVal ? String(linkVal).trim() : '',
                            status: 'NEW',
                            priority: ['LOW', 'MEDIUM', 'HIGH'].includes(String(priorityVal).toUpperCase()) ? String(priorityVal).toUpperCase() : 'MEDIUM',
                            assignedBy: req.user._id
                        };
                    });

                    // Insert in chunks of 5000 to avoid memory overload
                    const chunkSize = 5000;
                    let totalInserted = 0;
                    for (let i = 0; i < formattedLeads.length; i += chunkSize) {
                        const chunk = formattedLeads.slice(i, i + chunkSize);
                        try {
                            const result = await Lead.insertMany(chunk, { ordered: false });
                            totalInserted += result.length;
                        } catch (chunkErr) {
                            // If ordered: false is used, a BulkWriteError is thrown if ANY document fails
                            if (chunkErr.insertedDocs) {
                                totalInserted += chunkErr.insertedDocs.length;
                            }
                            console.error('Validation errors during bulk insert:', chunkErr.writeErrors?.map(e => e.errmsg) || chunkErr.message);
                        }
                    }
                    console.log(`Successfully inserted ${totalInserted} out of ${leadsData.length} leads!`);
                } catch (err) {
                    console.error('Background bulk import failed:', err);
                }
            }, 0);
        };

        if (ext === '.csv') {
            fs.createReadStream(req.file.path)
                .pipe(csv())
                .on('data', (data) => leads.push(data))
                .on('end', () => processBackground(leads))
                .on('error', (error) => {
                    fs.unlinkSync(req.file.path);
                    res.status(500).json({ message: 'Error parsing CSV file' });
                });
        } else if (ext === '.xlsx' || ext === '.xls') {
            try {
                const workbook = xlsx.readFile(req.file.path);
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                leads = xlsx.utils.sheet_to_json(worksheet);
                processBackground(leads);
            } catch (error) {
                fs.unlinkSync(req.file.path);
                res.status(500).json({ message: 'Error parsing Excel file' });
            }
        } else {
            fs.unlinkSync(req.file.path);
            return res.status(400).json({ message: 'Unsupported file format. Please upload .csv, .xls, or .xlsx' });
        }
    } catch (error) {
        if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        res.status(500).json({ message: error.message });
    }
};
