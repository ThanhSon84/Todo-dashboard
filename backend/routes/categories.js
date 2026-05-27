const express = require('express');
const router = express.Router();
const db = require('../config/db');
const authenticateToken = require('../middleware/auth');

router.use(authenticateToken);

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM categories WHERE user_id = ?', [req.user.id]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name } = req.body;
    const [result] = await db.query('INSERT INTO categories (name, user_id) VALUES (?, ?)', [name, req.user.id]);
    res.status(201).json({ id: result.insertId, name, user_id: req.user.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/bulk', async (req, res) => {
  try {
      const { categories } = req.body;
      const values = categories.map(c => [c.name, req.user.id]);
      await db.query('INSERT INTO categories (name, user_id) VALUES ?', [values]);
      res.status(201).json({message: 'Categories inserted'});
  } catch(error) {
      res.status(500).json({ error: error.message });
  }
});

module.exports = router;