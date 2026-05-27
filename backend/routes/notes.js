const express = require('express');
const router = express.Router();
const db = require('../config/db');
const authenticateToken = require('../middleware/auth');

router.use(authenticateToken);

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM notes WHERE user_id = ?', [req.user.id]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { title, content, color, pinned } = req.body;
    const [result] = await db.query(
      'INSERT INTO notes (title, content, color, pinned, user_id) VALUES (?, ?, ?, ?, ?)',
      [title, content, color || '#ffffff', pinned || false, req.user.id]
    );
    res.status(201).json({ id: result.insertId, ...req.body, user_id: req.user.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
    try {
      const { title, content, color, pinned } = req.body;
      await db.query(
        'UPDATE notes SET title = ?, content = ?, color = ?, pinned = ? WHERE id = ? AND user_id = ?',
        [title, content, color, pinned, req.params.id, req.user.id]
      );
      res.json({ message: 'Note updated' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  
  router.delete('/:id', async (req, res) => {
    try {
      await db.query('DELETE FROM notes WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
      res.json({ message: 'Note deleted' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

module.exports = router;