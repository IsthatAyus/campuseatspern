const express = require('express');
const auth = require('../middleware/auth');
const { pool } = require('../db');
const router = express.Router();

router.get('/', auth, async (req, res) => {
  const userId = req.user.id;

  try {
    const [weeklySpending, favorites, recommended] = await Promise.all([
      getWeeklySpending(userId),
      getFavorites(userId),
      getRecommended(userId),
    ]);

    res.json({ weeklySpending, favorites, recommended });
  } catch (err) {
    console.error('Dashboard fetch failed:', err);
    res.status(500).json({ error: 'Failed to load dashboard data' });
  }
});

async function getWeeklySpending(userId) {
  const { rows } = await pool.query(
    `SELECT date_trunc('day', created_at) AS day_date,
            SUM(total_amount) AS total
     FROM orders
     WHERE user_id = $1
       AND status != 'cancelled'
       AND created_at >= NOW() - INTERVAL '7 days'
     GROUP BY day_date
     ORDER BY day_date`,
    [userId]
  );

  const totalsByDate = new Map(
    rows.map((r) => [r.day_date.toISOString().slice(0, 10), Number(r.total)])
  );

  const days = [];
  const maxAmount = Math.max(1, ...Array.from(totalsByDate.values()));

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const amount = totalsByDate.get(key) || 0;

    days.push({
      day: d.toLocaleDateString('en-US', { weekday: 'short' }),
      amount,
      value: `रू${amount.toFixed(0)}`,
      heightPct: Math.round((amount / maxAmount) * 100),
      active: i === 0, // today
    });
  }

  return days;
}

// --- Favorites: this user's most-reordered items ------------------------
async function getFavorites(userId, limit = 3) {
  const { rows } = await pool.query(
    `SELECT mi.id,
            mi.name,
            mi.price,
            mi.is_available,
            COUNT(oi.id)::int AS order_count,
            MAX(o.created_at) AS last_ordered
     FROM order_items oi
     JOIN orders o ON o.id = oi.order_id
     JOIN menu_items mi ON mi.id = oi.menu_item_id
     WHERE o.user_id = $1
       AND o.status != 'cancelled'
     GROUP BY mi.id, mi.name, mi.price, mi.is_available
     ORDER BY order_count DESC, last_ordered DESC
     LIMIT $2`,
    [userId, limit]
  );

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    price: `रू ${Number(r.price).toFixed(0)}`,
    image: null,
    isAvailable: r.is_available,
    note: relativeDay(r.last_ordered),
  }));
}

// --- Recommended: most popular items restaurant-wide, last 30 days -----
async function getRecommended(userId, limit = 8) {
  const { rows } = await pool.query(
    `SELECT mi.id,
            mi.name,
            mi.price,
            mi.description,
            r.name AS restaurant_name,
            COUNT(oi.id)::int AS order_count
     FROM order_items oi
     JOIN orders o ON o.id = oi.order_id
     JOIN menu_items mi ON mi.id = oi.menu_item_id
     JOIN restaurants r ON r.id = mi.restaurant_id
     WHERE mi.is_available = true
       AND o.created_at >= NOW() - INTERVAL '30 days'
     GROUP BY mi.id, mi.name, mi.price, mi.description, r.name
     ORDER BY order_count DESC
     LIMIT $1`,
    [limit]
  );

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    price: `रू ${Number(r.price).toFixed(0)}`,
    subtitle: r.description || r.restaurant_name,
    image: null,
    orderCount: r.order_count,
  }));
}

function relativeDay(date) {
  const diffMs = Date.now() - new Date(date).getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (days <= 0) return 'Ordered today';
  if (days === 1) return 'Ordered yesterday';
  return `Ordered ${days} days ago`;
}

module.exports = router;