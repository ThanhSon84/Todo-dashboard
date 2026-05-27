const express = require('express');
const router = express.Router();
const db = require('../config/db');
const authenticateToken = require('../middleware/auth');

router.use(authenticateToken);

router.get('/task/:taskId', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM attachments WHERE task_id = ?', [req.params.taskId]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/event/:eventId', async (req, res) => {
    try {
      const [rows] = await db.query('SELECT * FROM attachments WHERE event_id = ?', [req.params.eventId]);
      res.json(rows);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

router.post('/', async (req, res) => {
  try {
    const { task_id, event_id, file_name, file_data } = req.body;
    const [result] = await db.query(
      'INSERT INTO attachments (task_id, event_id, file_name, file_data) VALUES (?, ?, ?, ?)',
      [task_id || null, event_id || null, file_name, file_data]
    );
    res.status(201).json({ id: result.insertId, task_id, event_id, file_name });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
    try {
      await db.query('DELETE FROM attachments WHERE id = ?', [req.params.id]);
      res.json({ message: 'Attachment deleted' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
});

module.exports = router;