const { query } = require('../config/database');
const path = require('path');

// GET /providers - list with filters
exports.getProviders = async (req, res) => {
  try {
    const {
      category, search, min_rating, max_price, availability,
      lat, lng, radius = 50,
      sort = 'rating', order = 'desc',
      page = 1, limit = 12
    } = req.query;

    const offset = (page - 1) * limit;
    const params = [];
    let whereConditions = ['p.is_active = true', 'u.is_active = true'];

    if (category) {
      params.push(category);
      whereConditions.push(`c.name ILIKE $${params.length}`);
    }

    if (search) {
      params.push(`%${search}%`);
      whereConditions.push(`(u.name ILIKE $${params.length} OR p.service_area ILIKE $${params.length} OR c.name ILIKE $${params.length})`);
    }

    if (min_rating) {
      params.push(parseFloat(min_rating));
      whereConditions.push(`p.avg_rating >= $${params.length}`);
    }

    if (max_price) {
      params.push(parseFloat(max_price));
      whereConditions.push(`p.base_price <= $${params.length}`);
    }

    if (availability) {
      params.push(availability);
      whereConditions.push(`p.availability_status = $${params.length}`);
    }

    const whereClause = whereConditions.join(' AND ');

    let orderClause = 'p.avg_rating DESC, p.total_reviews DESC';
    if (sort === 'price') orderClause = `p.base_price ${order.toUpperCase()}`;
    else if (sort === 'experience') orderClause = `p.experience_years ${order.toUpperCase()}`;
    else if (sort === 'bookings') orderClause = `p.total_bookings ${order.toUpperCase()}`;

    const countResult = await query(
      `SELECT COUNT(*) FROM providers p
       JOIN users u ON p.user_id = u.id
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE ${whereClause}`,
      params
    );

    const dataResult = await query(
      `SELECT
        p.id, p.experience_years, p.service_area, p.base_price, p.price_unit,
        p.availability_status, p.verification_level, p.avg_rating, p.total_reviews, p.total_bookings,
        u.id as user_id, u.name, u.phone, u.avatar_url, u.location_address,
        c.id as category_id, c.name as category_name, c.icon as category_icon
       FROM providers p
       JOIN users u ON p.user_id = u.id
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE ${whereClause}
       ORDER BY ${orderClause}
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset]
    );

    res.json({
      providers: dataResult.rows,
      pagination: {
        total: parseInt(countResult.rows[0].count),
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(parseInt(countResult.rows[0].count) / limit),
      },
    });
  } catch (err) {
    console.error('Get providers error:', err);
    res.status(500).json({ error: 'Failed to fetch providers' });
  }
};

// GET /providers/:id
exports.getProviderById = async (req, res) => {
  try {
    const { id } = req.params;

    const providerResult = await query(
      `SELECT
        p.*, u.name, u.phone, u.avatar_url, u.location_address, u.email,
        c.name as category_name, c.icon as category_icon
       FROM providers p
       JOIN users u ON p.user_id = u.id
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.id = $1 AND p.is_active = true`,
      [id]
    );

    if (!providerResult.rows[0]) {
      return res.status(404).json({ error: 'Provider not found' });
    }

    const servicesResult = await query(
      'SELECT * FROM services WHERE provider_id = $1 AND is_active = true',
      [id]
    );

    const reviewsResult = await query(
      `SELECT r.*, u.name as user_name, u.avatar_url as user_avatar
       FROM reviews r JOIN users u ON r.user_id = u.id
       WHERE r.provider_id = $1 AND r.is_visible = true
       ORDER BY r.created_at DESC LIMIT 10`,
      [id]
    );

    res.json({
      provider: providerResult.rows[0],
      services: servicesResult.rows,
      reviews: reviewsResult.rows,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch provider' });
  }
};

// POST /providers - register as provider
exports.registerProvider = async (req, res) => {
  try {
    const {
      category_id, bio, experience_years, service_area,
      service_area_radius, base_price, price_unit
    } = req.body;

    // Check if already a provider
    const existing = await query('SELECT id FROM providers WHERE user_id = $1', [req.user.id]);
    if (existing.rows[0]) {
      return res.status(400).json({ error: 'Already registered as provider' });
    }

    // Update user role
    await query('UPDATE users SET role = $1 WHERE id = $2', ['provider', req.user.id]);

    const result = await query(
      `INSERT INTO providers (user_id, category_id, bio, experience_years, service_area, service_area_radius, base_price, price_unit)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [req.user.id, category_id, bio, experience_years, service_area, service_area_radius, base_price, price_unit]
    );

    res.status(201).json({ provider: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to register provider' });
  }
};

// PUT /providers/me
exports.updateProvider = async (req, res) => {
  try {
    const {
      category_id, bio, experience_years, service_area,
      service_area_radius, base_price, price_unit, availability_status
    } = req.body;

    const result = await query(
      `UPDATE providers SET
        category_id=$1, bio=$2, experience_years=$3, service_area=$4,
        service_area_radius=$5, base_price=$6, price_unit=$7, availability_status=$8, updated_at=NOW()
       WHERE user_id=$9 RETURNING *`,
      [category_id, bio, experience_years, service_area, service_area_radius, base_price, price_unit, availability_status, req.user.id]
    );

    res.json({ provider: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update provider' });
  }
};

// GET /providers/me
exports.getMyProfile = async (req, res) => {
  try {
    const result = await query(
      `SELECT p.*, u.name, u.phone, u.avatar_url, u.email, u.location_address,
              c.name as category_name
       FROM providers p
       JOIN users u ON p.user_id = u.id
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.user_id = $1`,
      [req.user.id]
    );

    if (!result.rows[0]) {
      return res.status(404).json({ error: 'Provider profile not found' });
    }

    const services = await query('SELECT * FROM services WHERE provider_id = $1', [result.rows[0].id]);
    const bookings = await query(
      `SELECT b.*, u.name as user_name, u.phone as user_phone, s.service_name
       FROM bookings b JOIN users u ON b.user_id = u.id LEFT JOIN services s ON b.service_id = s.id
       WHERE b.provider_id = $1 ORDER BY b.created_at DESC LIMIT 20`,
      [result.rows[0].id]
    );

    res.json({
      provider: result.rows[0],
      services: services.rows,
      bookings: bookings.rows,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

// POST /providers/upload-document
exports.uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const fileUrl = `/uploads/${req.file.filename}`;

    await query(
      'UPDATE providers SET id_document_url=$1, id_verification_status=$2, updated_at=NOW() WHERE user_id=$3',
      [fileUrl, 'pending', req.user.id]
    );

    res.json({ message: 'Document uploaded successfully', url: fileUrl });
  } catch (err) {
    res.status(500).json({ error: 'Upload failed' });
  }
};

// POST /providers/:id/toggle-favorite
exports.toggleFavorite = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await query(
      'SELECT id FROM favorites WHERE user_id=$1 AND provider_id=$2',
      [req.user.id, id]
    );

    if (existing.rows[0]) {
      await query('DELETE FROM favorites WHERE user_id=$1 AND provider_id=$2', [req.user.id, id]);
      res.json({ favorited: false });
    } else {
      await query('INSERT INTO favorites (user_id, provider_id) VALUES ($1, $2)', [req.user.id, id]);
      res.json({ favorited: true });
    }
  } catch (err) {
    res.status(500).json({ error: 'Failed to toggle favorite' });
  }
};
