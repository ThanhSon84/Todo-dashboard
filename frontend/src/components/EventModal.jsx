import { useState } from 'react';
import api from '../services/api';

const EventModal = ({ event, categories, onClose, onSave }) => {
  const [title, setTitle] = useState(event ? event.title : '');
  const [description, setDescription] = useState(event?.description || '');
  const [categoryId, setCategoryId] = useState(event?.category_id || categories[0]?.id);
  const [startTime, setStartTime] = useState(event?.start_time ? new Date(event.start_time).toISOString().slice(0, 16) : '');
  const [duration, setDuration] = useState(event?.duration_minutes || 60);
  const [reminders, setReminders] = useState(event?.reminder_offsets ? (typeof event.reminder_offsets === 'string' ? JSON.parse(event.reminder_offsets) : event.reminder_offsets) : []);

  const handleReminderToggle = (offset) => {
      setReminders(prev => prev.includes(offset) ? prev.filter(o => o !== offset) : [...prev, offset]);
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const eventData = { title, description, category_id: categoryId, start_time: startTime, duration_minutes: duration, reminder_offsets: reminders };
    try {
        if (event && event.id) {
            await api.updateEvent(event.id, eventData);
            onSave(eventData);
        } else {
            const newEvent = await api.createEvent(eventData);
            onSave(newEvent);
        }
    } catch(err) {
        console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">{event ? 'Edit Event' : 'New Event'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Title</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border p-2 rounded dark:bg-gray-700 dark:border-gray-600" required />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border p-2 rounded dark:bg-gray-700 dark:border-gray-600" rows="2"></textarea>
          </div>
          <div className="mb-4 flex gap-4">
              <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">Start Time</label>
                  <input type="datetime-local" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="w-full border p-2 rounded dark:bg-gray-700 dark:border-gray-600" required />
              </div>
              <div className="w-24">
                  <label className="block text-sm font-medium mb-1">Dur. (min)</label>
                  <input type="number" value={duration} onChange={(e) => setDuration(e.target.value)} className="w-full border p-2 rounded dark:bg-gray-700 dark:border-gray-600" required />
              </div>
          </div>
          <div className="mb-4 flex gap-4">
              <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <select value={categoryId} onChange={(e) => setCategoryId(parseInt(e.target.value))} className="w-full border p-2 rounded dark:bg-gray-700 dark:border-gray-600">
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
              </div>
          </div>
          <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Reminders (minutes before)</label>
              <div className="flex gap-3">
                  {[5, 10, 30, 60].map(offset => (
                      <label key={offset} className="flex items-center gap-1 text-sm">
                          <input type="checkbox" checked={reminders.includes(offset)} onChange={() => handleReminderToggle(offset)} />
                          {offset}m
                      </label>
                  ))}
              </div>
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-300 dark:bg-gray-600 rounded">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded">Save</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EventModal;