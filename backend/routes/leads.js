const express = require('express');
const router = express.Router();
const { 
    createLead, 
    getLeads, 
    getLeadById, 
    updateLead, 
    assignLead, 
    addNote,
    deleteLead,
    importLeads
} = require('../controllers/leadController');
const { protect, authorize } = require('../middleware/auth');

const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

router.post('/import', protect, authorize('CEO', 'SALES_MANAGER'), upload.single('file'), importLeads);

router.route('/')
    .get(protect, getLeads)
    .post(protect, authorize('CEO', 'SALES_MANAGER'), createLead);

router.route('/:id')
    .get(protect, getLeadById)
    .put(protect, updateLead)
    .delete(protect, authorize('CEO', 'SALES_MANAGER', 'SALESPERSON'), deleteLead);

router.post('/:id/delete', protect, authorize('CEO', 'SALES_MANAGER', 'SALESPERSON'), deleteLead); // Secure POST fallback

router.put('/:id/assign', protect, authorize('CEO', 'SALES_MANAGER'), assignLead);
router.post('/:id/notes', protect, addNote);

module.exports = router;
