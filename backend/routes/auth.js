const express = require('express');
const router = express.Router();
const { login, register, getProfile, updateUserStatus, getUsers, googleLogin, updateProfileImage, updateProfile } = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');

router.post('/login', login);
router.post('/google', googleLogin);
router.post('/register', register);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.put('/profile/image', protect, updateProfileImage);
router.get('/users', protect, authorize('CEO', 'SALES_MANAGER'), getUsers);
router.put('/users/:id/status', protect, authorize('CEO', 'SALES_MANAGER'), updateUserStatus);

module.exports = router;
