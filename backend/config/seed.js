// backend/config/seed.js
// Run with: node config/seed.js
// Seeds sample providers and users for testing

const { pool } = require('./database');

const seed = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Create sample users
    const usersData = [
      { name: 'Rahul Sharma', phone: '+911234567891' },
      { name: 'Priya Patel', phone: '+911234567892' },
      { name: 'Amit Kumar', phone: '+911234567893' },
    ];

    const userIds = [];
    for (const u of usersData) {
      const r = await client.query(
        `INSERT INTO users (name, phone) VALUES ($1, $2) ON CONFLICT (phone) DO UPDATE SET name=$1 RETURNING id`,
        [u.name, u.phone]
      );
      userIds.push(r.rows[0].id);
    }

    // Get categories
    const catResult = await client.query('SELECT id, name FROM categories');
    const cats = {};
    catResult.rows.forEach(c => { cats[c.name] = c.id; });

    // Register providers
    const providersData = [
      {
        name: 'Suresh Electricals', phone: '+911234567894',
        category: 'Electrician', bio: '15 years experience in residential and commercial wiring.',
        experience: 15, area: 'Raipur, Chhattisgarh', price: 350
      },
      {
        name: 'Ramesh Plumbing', phone: '+911234567895',
        category: 'Plumber', bio: 'Expert in pipe repairs, leakages, and bathroom fittings.',
        experience: 8, area: 'New Delhi', price: 400
      },
      {
        name: 'Sunita Home Services', phone: '+911234567896',
        category: 'Maid', bio: 'Professional house cleaning and cooking services.',
        experience: 5, area: 'Mumbai', price: 800
      },
      {
        name: 'Mohan Auto Works', phone: '+911234567897',
        category: 'Mechanic', bio: 'All vehicle repairs, servicing, and maintenance.',
        experience: 12, area: 'Bangalore', price: 500
      },
      {
        name: 'Pooja Salon', phone: '+911234567898',
        category: 'Salon', bio: 'Hair cutting, coloring, and beauty treatments at home.',
        experience: 6, area: 'Hyderabad', price: 600
      },
    ];

    for (const p of providersData) {
      const userRes = await client.query(
        `INSERT INTO users (name, phone, role) VALUES ($1, $2, 'provider') ON CONFLICT (phone) DO UPDATE SET name=$1, role='provider' RETURNING id`,
        [p.name, p.phone]
      );
      const userId = userRes.rows[0].id;

      await client.query(
        `INSERT INTO providers (user_id, category_id, bio, experience_years, service_area, base_price, avg_rating, total_reviews, verification_level)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) ON CONFLICT (user_id) DO NOTHING`,
        [userId, cats[p.category], p.bio, p.experience, p.area, p.price,
         (4 + Math.random()).toFixed(1), Math.floor(Math.random() * 50 + 5), Math.floor(Math.random() * 2) + 1]
      );
    }

    await client.query('COMMIT');
    console.log('✅ Seed data inserted successfully');
    console.log('📱 Test user phones: +911234567891, +911234567892');
    console.log('🔧 Test provider phones: +911234567894 through +911234567898');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Seed failed:', err);
  } finally {
    client.release();
    pool.end();
  }
};

seed();
