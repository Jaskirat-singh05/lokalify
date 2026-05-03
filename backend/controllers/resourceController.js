const { query } = require('../config/database');

// ===== BOOKINGS =====
exports.createBooking = async (req, res) => {
  try {
    const { provider_id, service_id, booking_date, address, notes } = req.body;

    const result = await query(
      `INSERT INTO bookings (user_id, provider_id, service_id, booking_date, address, notes)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [req.user.id, provider_id, service_id, booking_date, address, notes]
    );

    // Increment provider bookings count
    await query('UPDATE providers SET total_bookings = total_bookings + 1 WHERE id = $1', [provider_id]);

    res.status(201).json({ booking: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create booking' });
  }
};

exports.getUserBookings = async (req, res) => {
  try {
    const result = await query(
      `SELECT b.*, u2.name as provider_name, u2.phone as provider_phone, u2.avatar_url as provider_avatar,
              c.name as category_name, s.service_name
       FROM bookings b
       JOIN providers p ON b.provider_id = p.id
       JOIN users u2 ON p.user_id = u2.id
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN services s ON b.service_id = s.id
       WHERE b.user_id = $1 ORDER BY b.created_at DESC`,
      [req.user.id]
    );
    res.json({ bookings: result.rows });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
};

exports.updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Providers can update, users can only cancel
    let result;
    if (req.user.role === 'provider') {
      const provResult = await query('SELECT id FROM providers WHERE user_id = $1', [req.user.id]);
      result = await query(
        'UPDATE bookings SET status=$1, updated_at=NOW() WHERE id=$2 AND provider_id=$3 RETURNING *',
        [status, id, provResult.rows[0].id]
      );
    } else {
      result = await query(
        `UPDATE bookings SET status='cancelled', updated_at=NOW() WHERE id=$1 AND user_id=$2 RETURNING *`,
        [id, req.user.id]
      );
    }

    if (!result.rows[0]) return res.status(404).json({ error: 'Booking not found' });
    res.json({ booking: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update booking' });
  }
};

// ===== REVIEWS =====
exports.createReview = async (req, res) => {
  try {
    const { provider_id, rating, comment, booking_id } = req.body;

    if (rating < 1 || rating > 5) return res.status(400).json({ error: 'Rating must be 1-5' });

    const result = await query(
      'INSERT INTO reviews (provider_id, user_id, booking_id, rating, comment) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [provider_id, req.user.id, booking_id, rating, comment]
    );

    // Update provider avg rating
    await query(
      `UPDATE providers SET
        avg_rating = (SELECT AVG(rating) FROM reviews WHERE provider_id = $1 AND is_visible = true),
        total_reviews = (SELECT COUNT(*) FROM reviews WHERE provider_id = $1 AND is_visible = true)
       WHERE id = $1`,
      [provider_id]
    );

    // Auto-upgrade to Top Rated if avg >= 4.5 and 10+ reviews
    await query(
      `UPDATE providers SET verification_level = 3
       WHERE id = $1 AND avg_rating >= 4.5 AND total_reviews >= 10 AND verification_level < 3`,
      [provider_id]
    );

    res.status(201).json({ review: result.rows[0] });
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Already reviewed this booking' });
    res.status(500).json({ error: 'Failed to create review' });
  }
};

exports.getProviderReviews = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const result = await query(
      `SELECT r.*, u.name as user_name, u.avatar_url as user_avatar
       FROM reviews r JOIN users u ON r.user_id = u.id
       WHERE r.provider_id = $1 AND r.is_visible = true
       ORDER BY r.created_at DESC LIMIT $2 OFFSET $3`,
      [id, limit, offset]
    );

    const count = await query(
      'SELECT COUNT(*) FROM reviews WHERE provider_id = $1 AND is_visible = true',
      [id]
    );

    res.json({ reviews: result.rows, total: parseInt(count.rows[0].count) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
};

// ===== SERVICES =====
exports.getServices = async (req, res) => {
  try {
    const { provider_id } = req.params;
    const result = await query(
      'SELECT * FROM services WHERE provider_id = $1 AND is_active = true ORDER BY price',
      [provider_id]
    );
    res.json({ services: result.rows });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch services' });
  }
};

exports.createService = async (req, res) => {
  try {
    const { service_name, description, price, price_unit, duration_minutes } = req.body;

    const provResult = await query('SELECT id FROM providers WHERE user_id = $1', [req.user.id]);
    if (!provResult.rows[0]) return res.status(403).json({ error: 'Not a provider' });

    const result = await query(
      'INSERT INTO services (provider_id, service_name, description, price, price_unit, duration_minutes) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [provResult.rows[0].id, service_name, description, price, price_unit, duration_minutes]
    );

    res.status(201).json({ service: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create service' });
  }
};

exports.deleteService = async (req, res) => {
  try {
    const { id } = req.params;
    const provResult = await query('SELECT id FROM providers WHERE user_id = $1', [req.user.id]);

    await query(
      'UPDATE services SET is_active = false WHERE id = $1 AND provider_id = $2',
      [id, provResult.rows[0].id]
    );
    res.json({ message: 'Service removed' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete service' });
  }
};

// ===== CATEGORIES =====
exports.getCategories = async (req, res) => {
  try {
    const result = await query(
      `SELECT c.*, COUNT(p.id) as provider_count
       FROM categories c
       LEFT JOIN providers p ON c.id = p.category_id AND p.is_active = true
       WHERE c.is_active = true GROUP BY c.id ORDER BY provider_count DESC`
    );
    res.json({ categories: result.rows });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};

exports.createCategory = async (req, res) => {
  try {
    const { name, icon, description } = req.body;
    const result = await query(
      'INSERT INTO categories (name, icon, description) VALUES ($1,$2,$3) RETURNING *',
      [name, icon, description]
    );
    res.status(201).json({ category: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create category' });
  }
};

// ===== ADMIN =====
exports.adminStats = async (req, res) => {
  try {
    const [users, providers, bookings, reviews] = await Promise.all([
      query('SELECT COUNT(*) FROM users WHERE role = $1', ['user']),
      query('SELECT COUNT(*) FROM providers'),
      query('SELECT COUNT(*) FROM bookings'),
      query('SELECT COUNT(*) FROM reviews'),
    ]);

    const recentProviders = await query(
      `SELECT p.*, u.name, u.phone, c.name as category_name
       FROM providers p JOIN users u ON p.user_id = u.id LEFT JOIN categories c ON p.category_id = c.id
       ORDER BY p.created_at DESC LIMIT 5`
    );

    const pendingVerifications = await query(
      `SELECT p.*, u.name, u.phone
       FROM providers p JOIN users u ON p.user_id = u.id
       WHERE p.id_verification_status = 'pending' AND p.id_document_url IS NOT NULL`
    );

    res.json({
      stats: {
        users: parseInt(users.rows[0].count),
        providers: parseInt(providers.rows[0].count),
        bookings: parseInt(bookings.rows[0].count),
        reviews: parseInt(reviews.rows[0].count),
      },
      recentProviders: recentProviders.rows,
      pendingVerifications: pendingVerifications.rows,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, role, search } = req.query;
    const offset = (page - 1) * limit;
    let params = [];
    let where = [];

    if (role) { params.push(role); where.push(`role = $${params.length}`); }
    if (search) { params.push(`%${search}%`); where.push(`(name ILIKE $${params.length} OR phone ILIKE $${params.length})`); }

    const whereStr = where.length ? 'WHERE ' + where.join(' AND ') : '';

    const result = await query(
      `SELECT id, name, phone, role, is_active, created_at FROM users ${whereStr}
       ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset]
    );
    const count = await query(`SELECT COUNT(*) FROM users ${whereStr}`, params);

    res.json({ users: result.rows, total: parseInt(count.rows[0].count) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

exports.toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await query(
      'UPDATE users SET is_active = NOT is_active WHERE id = $1 RETURNING id, name, is_active',
      [id]
    );
    res.json({ user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to toggle user' });
  }
};

exports.verifyProvider = async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body; // 'approve' or 'reject'

    const status = action === 'approve' ? 'approved' : 'rejected';
    const id_verified = action === 'approve';
    const verification_level = action === 'approve' ? 2 : 1;

    const result = await query(
      `UPDATE providers SET id_verification_status=$1, id_verified=$2, verification_level=$3
       WHERE id=$4 RETURNING *`,
      [status, id_verified, verification_level, id]
    );

    res.json({ provider: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to verify provider' });
  }
};

exports.getFavorites = async (req, res) => {
  try {
    const result = await query(
      `SELECT p.id, p.avg_rating, p.availability_status, p.verification_level,
              u.name, u.avatar_url, c.name as category_name
       FROM favorites f
       JOIN providers p ON f.provider_id = p.id
       JOIN users u ON p.user_id = u.id
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE f.user_id = $1`,
      [req.user.id]
    );
    res.json({ favorites: result.rows });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch favorites' });
  }
};
