const express = require('express');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

const { authenticate, requireRole } = require('../middleware/auth');
const authCtrl = require('../controllers/authController');
const providerCtrl = require('../controllers/providerController');
const resCtrl = require('../controllers/resourceController');

// File upload config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${uuidv4()}${path.extname(file.originalname)}`),
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|pdf/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) cb(null, true);
    else cb(new Error('Only images and PDFs allowed'));
  },
});

// ===== AUTH =====
router.post('/auth/send-otp', authCtrl.sendOtp);
router.post('/auth/verify-otp', authCtrl.verifyOtp);
router.get('/auth/me', authenticate, authCtrl.getMe);
router.put('/auth/profile', authenticate, authCtrl.updateProfile);

// ===== CATEGORIES =====
router.get('/categories', resCtrl.getCategories);
router.post('/categories', authenticate, requireRole('admin'), resCtrl.createCategory);

// ===== PROVIDERS =====
router.get('/providers', providerCtrl.getProviders);
router.get('/providers/me', authenticate, requireRole('provider'), providerCtrl.getMyProfile);
router.post('/providers/register', authenticate, providerCtrl.registerProvider);
router.put('/providers/me', authenticate, requireRole('provider'), providerCtrl.updateProvider);
router.post('/providers/upload-document', authenticate, requireRole('provider'), upload.single('document'), providerCtrl.uploadDocument);
router.get('/providers/:id', providerCtrl.getProviderById);
router.post('/providers/:id/favorite', authenticate, providerCtrl.toggleFavorite);

// ===== SERVICES =====
router.get('/providers/:provider_id/services', resCtrl.getServices);
router.post('/services', authenticate, requireRole('provider'), resCtrl.createService);
router.delete('/services/:id', authenticate, requireRole('provider'), resCtrl.deleteService);

// ===== REVIEWS =====
router.get('/providers/:id/reviews', resCtrl.getProviderReviews);
router.post('/reviews', authenticate, resCtrl.createReview);

// ===== BOOKINGS =====
router.post('/bookings', authenticate, resCtrl.createBooking);
router.get('/bookings/my', authenticate, resCtrl.getUserBookings);
router.patch('/bookings/:id/status', authenticate, resCtrl.updateBookingStatus);

// ===== USER =====
router.get('/user/favorites', authenticate, resCtrl.getFavorites);

// ===== ADMIN =====
router.get('/admin/stats', authenticate, requireRole('admin'), resCtrl.adminStats);
router.get('/admin/users', authenticate, requireRole('admin'), resCtrl.getAllUsers);
router.patch('/admin/users/:id/toggle', authenticate, requireRole('admin'), resCtrl.toggleUserStatus);
router.patch('/admin/providers/:id/verify', authenticate, requireRole('admin'), resCtrl.verifyProvider);

module.exports = router;
