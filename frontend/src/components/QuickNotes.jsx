import { useState, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';

const QuickNotes = () => {
    const [notes, setNotes] = useState([]);
    const [newNoteTitle, setNewNoteTitle] = useState('');

    useEffect(() => {
        loadNotes();
    }, []);

    const loadNotes = async () => {
        try {
            const data = await api.getNotes();
            setNotes(data);
        } catch (err) {
            console.error(err);
        }
    }

    const handleAddNote = async (e) => {
        e.preventDefault();
        if (!newNoteTitle.trim()) return;
        try {
            const note = await api.createNote({ title: newNoteTitle, content: '' });
            setNotes([...notes, note]);
            setNewNoteTitle('');
            toast.success("Note added");
        } catch (err) {
            console.error(err);
            toast.error("Failed to add note");
        }
    }

    const handleDeleteNote = async (id) => {
        try {
            await api.deleteNote(id);
            setNotes(notes.filter(n => n.id !== id));
            toast.info("Note deleted");
        } catch(err) {
            console.error(err);
        }
    }

    return (
        <div className="mt-6 bg-white dark:bg-gray-800 p-4 rounded shadow">
            <h2 className="font-bold text-lg mb-4">Ghi chú nhanh</h2>
            <form onSubmit={handleAddNote} className="mb-4">
                <input 
                    type="text" 
                    value={newNoteTitle} 
                    onChange={e => setNewNoteTitle(e.target.value)} 
                    placeholder="Thêm ghi chú..." 
                    className="w-full md:w-1/2 p-2 border rounded text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
            </form>
            <div className="flex gap-4 overflow-x-auto pb-2">
                 {notes.length === 0 ? (
                     <p className="text-sm text-gray-500 italic">Chưa có ghi chú nào.</p>
                 ) : (
                     notes.map(note => (
                         <div key={note.id} className="min-w-[200px] bg-yellow-100 dark:bg-yellow-900 p-3 rounded shadow flex justify-between items-start">
                             <p className="text-sm flex-1 break-words dark:text-gray-100">{note.title}</p>
                             <button onClick={() => handleDeleteNote(note.id)} className="text-red-500 text-xs ml-2">x</button>
                         </div>
                     ))
                 )}
            </div>
        </div>
    );
}

export default QuickNotes;