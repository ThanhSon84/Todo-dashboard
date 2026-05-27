const express = require('express');
const router = express.Router();
const db = require('../config/db');
const authenticateToken = require('../middleware/auth');

router.use(authenticateToken);

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM tasks WHERE user_id = ?', [req.user.id]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { title, description, category_id, priority, due_at, start_time, completed } = req.body;
    const [result] = await db.query(
      'INSERT INTO tasks (title, description, category_id, user_id, priority, due_at, start_time, completed) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [title, description, category_id, req.user.id, priority, due_at, start_time, completed || false]
    );
    res.status(201).json({ id: result.insertId, title, description, category_id, user_id: req.user.id, priority, due_at, start_time, completed });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { title, description, category_id, priority, due_at, start_time, completed } = req.body;
    await db.query(
      'UPDATE tasks SET title = ?, description = ?, category_id = ?, priority = ?, due_at = ?, start_time = ?, completed = ? WHERE id = ? AND user_id = ?',
      [title, description, category_id, priority, due_at, start_time, completed, req.params.id, req.user.id]
    );
    res.json({ message: 'Task updated' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM tasks WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    res.json({ message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;