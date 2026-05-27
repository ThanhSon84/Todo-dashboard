import { useState, useEffect } from 'react';
import api from '../services/api';

const TaskModal = ({ task, categories, onClose, onSave }) => {
  const [title, setTitle] = useState(task ? task.title : '');
  const [description, setDescription] = useState(task?.description || '');
  const [categoryId, setCategoryId] = useState(task?.category_id || categories[0]?.id);
  const [priority, setPriority] = useState(task?.priority || 'medium');
  const [dueAt, setDueAt] = useState(task?.due_at ? new Date(task.due_at).toISOString().slice(0, 16) : '');
  const [startTime, setStartTime] = useState(task?.start_time ? new Date(task.start_time).toISOString().slice(0, 16) : '');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const taskData = { ...task, title, description, category_id: categoryId, priority, due_at: dueAt || null, start_time: startTime || null };
    try {
        if (task && task.id) {
            await api.updateTask(task.id, taskData);
            onSave(taskData);
        }
    } catch(err) {
        console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">{task ? 'Edit Task' : 'New Task'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Title</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border p-2 rounded dark:bg-gray-700 dark:border-gray-600" required />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border p-2 rounded dark:bg-gray-700 dark:border-gray-600" rows="3"></textarea>
          </div>
          <div className="mb-4 flex gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium mb-1">Category</label>
                <select value={categoryId} onChange={(e) => setCategoryId(parseInt(e.target.value))} className="w-full border p-2 rounded dark:bg-gray-700 dark:border-gray-600">
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium mb-1">Priority</label>
                <select value={priority} onChange={(e) => setPriority(e.target.value)} className="w-full border p-2 rounded dark:bg-gray-700 dark:border-gray-600">
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                </select>
              </div>
          </div>
          <div className="mb-4 flex gap-4">
              <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">Start Time</label>
                  <input type="datetime-local" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="w-full border p-2 rounded dark:bg-gray-700 dark:border-gray-600" />
              </div>
              <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">Due Date</label>
                  <input type="datetime-local" value={dueAt} onChange={(e) => setDueAt(e.target.value)} className="w-full border p-2 rounded dark:bg-gray-700 dark:border-gray-600" />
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

export default TaskModal;