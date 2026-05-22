const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const axios = require('axios');
const { OAuth2Client } = require('google-auth-library');
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d'
    });
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
    const { email, password } = req.body;
    
    if (!email || !password) {
        return res.status(400).json({ message: 'Please provide email and password' });
    }

    try {
        const user = await User.findOne({ email }).select('+password');

        if (!user || !user.password) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        if (user.status === 'BLOCKED') {
            return res.status(401).json({ message: 'Your account is blocked. Please contact admin.' });
        }

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            profileImage: user.profileImage,
            token: generateToken(user._id)
        });
    } catch (error) {
        console.error('Login Error:', error);
        res.status(500).json({ message: 'Authentication failed. Please try again later.' });
    }
};
// @desc    Google Auth Login
// @route   POST /api/auth/google
// @access  Public
exports.googleLogin = async (req, res) => {
    const { token } = req.body;

    if (!token) {
        return res.status(400).json({ message: 'No token provided' });
    }

    try {
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });

        const { name, email, picture, sub } = ticket.getPayload();

        let user = await User.findOne({ email });

        if (!user) {
            // Create new user if not exists
            user = await User.create({
                name,
                email,
                password: sub + process.env.JWT_SECRET, // Dummy password for Google users
                profileImage: picture || 'https://cdn-icons-png.flaticon.com/512/149/149071.png',
                role: 'SALESPERSON', // Default role for new Google users
            });
        }

        if (user.status === 'BLOCKED') {
            return res.status(401).json({ message: 'Your account is blocked. Please contact admin.' });
        }

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            profileImage: user.profileImage,
            token: generateToken(user._id),
        });

    } catch (error) {
        console.error('Google Auth Error:', error);
        res.status(401).json({ message: 'Google authentication failed' });
    }
};

// @desc    Register a new user (Only CEO can create Managers, Managers can create Salespersons)
// @route   POST /api/auth/register
// @access  Private/Admin
exports.register = async (req, res) => {
    const { name, email, password, role, phone } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ message: 'Please provide name, email and password' });
    }

    try {
        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({
            name,
            email,
            password,
            role,
            phone
        });

        if (user) {
            // Trigger Make.com Webhook if configured
            if (process.env.MAKE_WEBHOOK_URL) {
                try {
                    await axios.post(process.env.MAKE_WEBHOOK_URL, {
                        event: 'NEW_USER_REGISTERED',
                        user: {
                            name: user.name,
                            email: user.email,
                            role: user.role,
                            phone: user.phone
                        }
                    });
                    console.log('Webhook triggered successfully');
                } catch (webhookError) {
                    console.error('Failed to trigger Make.com webhook:', webhookError.message);
                }
            }

            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id)
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
exports.getProfile = async (req, res) => {
    const user = await User.findById(req.user._id);

    if (user) {
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            phone: user.phone,
            profileImage: user.profileImage
        });
    } else {
        res.status(404).json({ message: 'User not found' });
    }
};

// @desc    Get all users
// @route   GET /api/auth/users
// @access  Private (CEO, Manager)
exports.getUsers = async (req, res) => {
    try {
        const users = await User.find({}).sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update user status
// @route   PUT /api/auth/users/:id/status
// @access  Private (CEO, Manager)
exports.updateUserStatus = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.status = user.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE';
        await user.save();

        res.json({ message: `User ${user.status === 'ACTIVE' ? 'unblocked' : 'blocked'} successfully`, status: user.status });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update user profile image
// @route   PUT /api/auth/profile/image
// @access  Private
exports.updateProfileImage = async (req, res) => {
    try {
        const { profileImage } = req.body;

        if (!profileImage) {
            return res.status(400).json({ message: 'No image data provided' });
        }

        // Basic validation: must be a base64 data URL
        if (!profileImage.startsWith('data:image/')) {
            return res.status(400).json({ message: 'Invalid image format' });
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { profileImage },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({
            profileImage: user.profileImage,
            message: 'Profile photo updated successfully'
        });
    } catch (error) {
        console.error('Profile image update error:', error);
        res.status(500).json({ message: 'Failed to update profile image' });
    }
};

// @desc    Update user profile (name, phone)
// @route   PUT /api/auth/profile
// @access  Private
exports.updateProfile = async (req, res) => {
    try {
        const { name, phone } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({ message: 'Name is required' });
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { name: name.trim(), phone: phone?.trim() || '' },
            { new: true }
        );

        if (!user) return res.status(404).json({ message: 'User not found' });

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            phone: user.phone,
            profileImage: user.profileImage,
            message: 'Profile updated successfully'
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ message: 'Failed to update profile' });
    }
};
