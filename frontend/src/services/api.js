import axios from 'axios';

const BASE_URL = 'http://localhost:3000/api';

const api = {
    // Categories
    getCategories: async () => {
        const res = await axios.get(`${BASE_URL}/categories`);
        return res.data;
    },
    createBulkCategories: async (categories) => {
        const res = await axios.post(`${BASE_URL}/categories/bulk`, { categories });
        return res.data;
    },

    // Tasks
    getTasks: async () => {
        const res = await axios.get(`${BASE_URL}/tasks`);
        return res.data;
    },
    createTask: async (taskData) => {
        const res = await axios.post(`${BASE_URL}/tasks`, taskData);
        return res.data;
    },
    updateTask: async (id, taskData) => {
        const res = await axios.put(`${BASE_URL}/tasks/${id}`, taskData);
        return res.data;
    },
    deleteTask: async (id) => {
        const res = await axios.delete(`${BASE_URL}/tasks/${id}`);
        return res.data;
    },

    // Events
    getEvents: async () => {
        const res = await axios.get(`${BASE_URL}/events`);
        return res.data;
    },
    createEvent: async (eventData) => {
        const res = await axios.post(`${BASE_URL}/events`, eventData);
        return res.data;
    },
    updateEvent: async (id, eventData) => {
        const res = await axios.put(`${BASE_URL}/events/${id}`, eventData);
        return res.data;
    },
    deleteEvent: async (id) => {
        const res = await axios.delete(`${BASE_URL}/events/${id}`);
        return res.data;
    },

    // Notes
    getNotes: async () => {
        const res = await axios.get(`${BASE_URL}/notes`);
        return res.data;
    },
    createNote: async (noteData) => {
        const res = await axios.post(`${BASE_URL}/notes`, noteData);
        return res.data;
    },
    deleteNote: async (id) => {
        const res = await axios.delete(`${BASE_URL}/notes/${id}`);
        return res.data;
    },
    
    // Attachments
    getTaskAttachments: async (taskId) => {
        const res = await axios.get(`${BASE_URL}/attachments/task/${taskId}`);
        return res.data;
    },
    uploadAttachment: async (data) => {
         const res = await axios.post(`${BASE_URL}/attachments`, data);
         return res.data;
    },
    deleteAttachment: async(id) => {
         const res = await axios.delete(`${BASE_URL}/attachments/${id}`);
         return res.data;
    }
};

export default api;