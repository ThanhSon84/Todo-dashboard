const express = require('express');
const router = express.Router();
const db = require('../config/db');
const authenticateToken = require('../middleware/auth');

router.use(authenticateToken);

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM events WHERE user_id = ?', [req.user.id]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { title, description, category_id, start_time, duration_minutes, location, reminder_offsets } = req.body;
    const offsets = reminder_offsets ? JSON.stringify(reminder_offsets) : null;
    const [result] = await db.query(
      'INSERT INTO events (title, description, category_id, user_id, start_time, duration_minutes, location, reminder_offsets) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [title, description, category_id, req.user.id, start_time, duration_minutes, location, offsets]
    );
    res.status(201).json({ id: result.insertId, ...req.body, user_id: req.user.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
    try {
        const { title, description, category_id, start_time, duration_minutes, location, reminder_offsets } = req.body;
        const offsets = reminder_offsets ? JSON.stringify(reminder_offsets) : null;
        await db.query(
          'UPDATE events SET title = ?, description = ?, category_id = ?, start_time = ?, duration_minutes = ?, location = ?, reminder_offsets = ? WHERE id = ? AND user_id = ?',
          [title, description, category_id, start_time, duration_minutes, location, offsets, req.params.id, req.user.id]
        );
        res.json({ message: 'Event updated' });
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
});

router.delete('/:id', async (req, res) => {
    try {
      await db.query('DELETE FROM events WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
      res.json({ message: 'Event deleted' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
});

module.exports = router;