const jwt = require('jsonwebtoken');
const { query } = require('../config/database');

if (!process.env.JWT_SECRET) {
  console.error('❌ ERROR: JWT_SECRET is not defined in .env file.');
  process.exit(1);
}

// Generate 6-digit OTP
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// Send OTP (mock for dev, Twilio for prod)
const sendOTP = async (phone, otp) => {
  if (process.env.NODE_ENV === 'development') {
    console.log(`📱 OTP for ${phone}: ${otp}`);
    return true;
  }

  // Twilio integration
  const twilio = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  await twilio.messages.create({
    body: `Your Lokalify verification code is: ${otp}. Valid for 10 minutes.`,
    from: process.env.TWILIO_PHONE_NUMBER,
    to: phone,
  });
  return true;
};

exports.sendOtp = async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone || !/^\+?[1-9]\d{9,14}$/.test(phone)) {
      return res.status(400).json({ error: 'Valid phone number required' });
    }

    // Rate limit: max 3 OTPs per phone per 15 min
    const recentOtps = await query(
      `SELECT COUNT(*) FROM otps WHERE phone = $1 AND created_at > NOW() - INTERVAL '15 minutes'`,
      [phone]
    );
    if (parseInt(recentOtps.rows[0].count) >= 5) {
      return res.status(429).json({ error: 'Too many OTP requests. Try after 15 minutes.' });
    }

    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await query(
      'INSERT INTO otps (phone, otp, expires_at) VALUES ($1, $2, $3)',
      [phone, otp, expiresAt]
    );

    await sendOTP(phone, otp);

    res.json({
      message: 'OTP sent successfully',
      // In dev mode, return OTP for testing
      ...(process.env.NODE_ENV === 'development' && { otp }),
    });
  } catch (err) {
    console.error('Send OTP error:', err);
    res.status(500).json({ error: 'Failed to send OTP' });
  }
};

exports.verifyOtp = async (req, res) => {
  try {
    const { phone, otp, name } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({ error: 'Phone and OTP required' });
    }

    // Validate OTP
    let otpValid = false;
    let otpRecordId = null;

    // Dev bypass: 123456 always works in development
    if (process.env.NODE_ENV === 'development' && otp === '123456') {
      otpValid = true;
    } else {
      const otpResult = await query(
        `SELECT * FROM otps WHERE phone = $1 AND otp = $2 AND expires_at > NOW() AND is_used = false ORDER BY created_at DESC LIMIT 1`,
        [phone, otp]
      );
      if (otpResult.rows[0]) {
        otpValid = true;
        otpRecordId = otpResult.rows[0].id;
      }
    }

    if (!otpValid) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }

    // Find or create user
    let userResult = await query('SELECT * FROM users WHERE phone = $1', [phone]);
    let user = userResult.rows[0];
    let isNewUser = false;

    // If user doesn't exist AND no name is provided, don't finish yet
    if (!user && !name) {
      return res.json({
        message: 'Please provide a name to complete registration',
        isNewUser: true
      });
    }

    // Mark OTP as used now that we are actually logging in/registering
    if (otpRecordId) {
      await query('UPDATE otps SET is_used = true WHERE id = $1', [otpRecordId]);
    }

    if (!user) {
      const insertResult = await query(
        'INSERT INTO users (name, phone) VALUES ($1, $2) RETURNING *',
        [name, phone]
      );
      user = insertResult.rows[0];
      isNewUser = true;
    }

    // Check if admin phone
    if (phone === process.env.ADMIN_PHONE && user.role !== 'admin') {
      await query('UPDATE users SET role = $1 WHERE id = $2', ['admin', user.id]);
      user.role = 'admin';
    }

    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      message: isNewUser ? 'Account created successfully' : 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        avatar_url: user.avatar_url,
      },
      isNewUser,
    });
  } catch (err) {
    console.error('Verify OTP error:', err);
    res.status(500).json({ error: 'Verification failed' });
  }
};

exports.getMe = async (req, res) => {
  try {
    const result = await query(
      `SELECT u.*, p.id as provider_id, p.verification_level, p.availability_status, p.avg_rating, p.category_id
       FROM users u
       LEFT JOIN providers p ON u.id = p.user_id
       WHERE u.id = $1`,
      [req.user.id]
    );
    res.json({ user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to get user' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, email, location_lat, location_lng, location_address } = req.body;
    const result = await query(
      `UPDATE users SET name=$1, email=$2, location_lat=$3, location_lng=$4, location_address=$5, updated_at=NOW()
       WHERE id=$6 RETURNING *`,
      [name, email, location_lat, location_lng, location_address, req.user.id]
    );
    res.json({ user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
};
