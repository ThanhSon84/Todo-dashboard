const express = require('express');
const cors = require('cors');
const app = express();
const port = 3000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

const authRoutes = require('./routes/auth');
const categoriesRoutes = require('./routes/categories');
const tasksRoutes = require('./routes/tasks');
const eventsRoutes = require('./routes/events');
const notesRoutes = require('./routes/notes');
const attachmentsRoutes = require('./routes/attachments');

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/tasks', tasksRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/attachments', attachmentsRoutes);

app.listen(port, () => {
  console.log(`Backend server running on http://localhost:${port}`);
});