import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import TaskBoard from '../components/TaskBoard';
import ThemeToggle from '../components/ThemeToggle';
import api from '../services/api';
import fileDownload from 'js-file-download';
import React from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import EventModal from '../components/EventModal';
import { format } from 'date-fns';
import QuickNotes from '../components/QuickNotes';

const Dashboard = () => {
  const { isAuthenticated, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [events, setEvents] = useState([]);
  const [filterKeyword, setFilterKeyword] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // all, completed, active
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const fileInputRef = React.useRef(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    } else {
        loadData();
    }
  }, [isAuthenticated, navigate]);

  // Reminder Logic
  useEffect(() => {
      const interval = setInterval(() => {
          const now = new Date();
          events.forEach(event => {
              if (!event.reminder_offsets) return;
              
              const offsets = typeof event.reminder_offsets === 'string' ? JSON.parse(event.reminder_offsets) : event.reminder_offsets;
              const eventStart = new Date(event.start_time);
              
              offsets.forEach(offsetMinutes => {
                  const reminderTime = new Date(eventStart.getTime() - offsetMinutes * 60000);
                  // Check if current time is within a 1-minute window of the reminder time
                  const diff = Math.abs(now - reminderTime);
                  if (diff < 60000 && !event[`reminded_${offsetMinutes}`]) {
                      toast.info(`Nhắc nhở: Sự kiện "${event.title}" sẽ diễn ra sau ${offsetMinutes} phút nữa!`);
                      // Mutate to prevent spamming within the same minute
                      event[`reminded_${offsetMinutes}`] = true;
                  }
              });
          });
      }, 30000); // check every 30 seconds
      return () => clearInterval(interval);
  }, [events]);

  const loadData = async () => {
    try {
        let cats = await api.getCategories();
        if (cats.length === 0) {
             const defaultCats = [
                 { name: 'Dự kiến' },
                 { name: 'Công việc' },
                 { name: 'Cá nhân' },
                 { name: 'Dự án' }
             ];
             await api.createBulkCategories(defaultCats);
             cats = await api.getCategories();
        }
        
        // Remove duplicate categories by name in case StrictMode runs useEffect twice
        const uniqueCats = cats.reduce((acc, current) => {
            const x = acc.find(item => item.name === current.name);
            if (!x) {
                return acc.concat([current]);
            } else {
                return acc;
            }
        }, []);
        
        setCategories(uniqueCats);
        const fetchedTasks = await api.getTasks();
        setTasks(fetchedTasks);
        const fetchedEvents = await api.getEvents();
        setEvents(fetchedEvents);
    } catch(err) {
        console.error('Failed to load data', err);
        if(err.response?.status === 401) {
            logout();
        }
    }
  }

  const handleExport = async () => {
      try {
          const exportData = { categories, tasks, events };
          fileDownload(JSON.stringify(exportData, null, 2), 'todo-export.json');
          toast.success("Dữ liệu đã được xuất.");
      } catch(err) {
          console.error(err);
          toast.error("Xuất dữ liệu thất bại.");
      }
  }

  const handleImport = (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = async (event) => {
          try {
              const data = JSON.parse(event.target.result);
              if (!data.categories) throw new Error("Invalid format");
              
              toast.info("Đang xử lý import...");
              
              // Import categories and map old IDs to new IDs
              const categoryIdMap = {};
              for (const cat of data.categories) {
                  const newCat = await api.createBulkCategories([{ name: cat.name }]);
                  // Because createBulkCategories returns generic success, 
                  // to do this precisely we should fetch categories again to map names
              }
              
              // Fetch newly created categories to build the map based on names
              const updatedCats = await api.getCategories();
              data.categories.forEach(oldCat => {
                  const matchedCat = updatedCats.find(c => c.name === oldCat.name);
                  if (matchedCat) {
                      categoryIdMap[oldCat.id] = matchedCat.id;
                  }
              });

              if (data.tasks) {
                  for (const task of data.tasks) {
                      const newCatId = categoryIdMap[task.category_id] || updatedCats[0]?.id;
                      await api.createTask({
                          title: task.title,
                          description: task.description,
                          category_id: newCatId,
                          priority: task.priority,
                          due_at: task.due_at,
                          completed: task.completed
                      });
                  }
              }

              if (data.events) {
                  for (const ev of data.events) {
                      const newCatId = categoryIdMap[ev.category_id] || updatedCats[0]?.id;
                      await api.createEvent({
                          title: ev.title,
                          description: ev.description,
                          category_id: newCatId,
                          start_time: ev.start_time,
                          duration_minutes: ev.duration_minutes,
                          reminder_offsets: ev.reminder_offsets
                      });
                  }
              }

              toast.success("Import thành công!");
              loadData(); // Reload UI
              
          } catch(err) {
              console.error(err);
              toast.error("Lỗi import dữ liệu. File không hợp lệ.");
          }
      };
      reader.readAsText(file);
      e.target.value = null; // Reset input
  }

  const handleDeleteEvent = async (id) => {
      try {
          await api.deleteEvent(id);
          setEvents(events.filter(e => e.id !== id));
          toast.info("Đã xóa sự kiện");
      } catch(err) {
          console.error(err);
      }
  }

  if (!isAuthenticated) return null;

  const filteredTasks = tasks.filter(t => {
      const matchKeyword = t.title.toLowerCase().includes(filterKeyword.toLowerCase()) || (t.description || '').toLowerCase().includes(filterKeyword.toLowerCase());
      const matchStatus = filterStatus === 'all' ? true : (filterStatus === 'completed' ? t.completed : !t.completed);
      return matchKeyword && matchStatus;
  });

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 overflow-hidden">
      <Sidebar events={events} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex justify-between items-center p-4 bg-white dark:bg-gray-800 shadow z-10">
          <div className="flex items-center gap-4">
              <h1 className="text-xl font-bold">Todo Dashboard</h1>
              <div className="text-sm bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded">
                  Tổng task: {totalTasks} | Hoàn thành: {completedTasks}
              </div>
          </div>
          
          <div className="flex items-center gap-4">
             <input 
                 type="text" 
                 placeholder="Lọc task..." 
                 value={filterKeyword}
                 onChange={e => setFilterKeyword(e.target.value)}
                 className="p-2 border rounded text-sm dark:bg-gray-700 dark:border-gray-600"
             />
             <select 
                 value={filterStatus} 
                 onChange={e => setFilterStatus(e.target.value)}
                 className="p-2 border rounded text-sm dark:bg-gray-700 dark:border-gray-600"
             >
                 <option value="all">Tất cả</option>
                 <option value="active">Đang làm</option>
                 <option value="completed">Đã xong</option>
             </select>
             <button onClick={() => setIsEventModalOpen(true)} className="bg-green-500 text-white px-4 py-2 rounded text-sm hover:bg-green-600">+ Sự kiện</button>
             
             <div className="flex gap-2">
                 <input 
                     type="file" 
                     accept=".json" 
                     ref={fileInputRef} 
                     style={{ display: 'none' }} 
                     onChange={handleImport} 
                 />
                 <button onClick={() => fileInputRef.current?.click()} className="bg-yellow-500 text-white px-4 py-2 rounded text-sm hover:bg-yellow-600">Import</button>
                 <button onClick={handleExport} className="bg-blue-500 text-white px-4 py-2 rounded text-sm hover:bg-blue-600">Export</button>
             </div>

             <button onClick={logout} className="bg-red-500 text-white px-4 py-2 rounded text-sm hover:bg-red-600">Logout</button>
          </div>
        </header>

        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900 p-4">
            
            {/* Events summary ribbon */}
            {events.length > 0 && (
                <div className="mb-4 flex gap-2 overflow-x-auto pb-2">
                    {events.map(event => (
                        <div key={event.id} className="min-w-[200px] bg-white dark:bg-gray-800 p-3 rounded shadow border-l-4 border-blue-500 flex justify-between">
                            <div>
                                <h3 className="font-bold text-sm">{event.title}</h3>
                                <p className="text-xs text-gray-500">{format(new Date(event.start_time), 'PPp')}</p>
                            </div>
                            <button onClick={() => handleDeleteEvent(event.id)} className="text-red-500 text-xs">X</button>
                        </div>
                    ))}
                </div>
            )}

            <div className="flex-1 min-h-0">
                <TaskBoard categories={categories} tasks={filteredTasks} setTasks={setTasks} allTasks={tasks} />
            </div>

            <QuickNotes />
        </main>
      </div>

      {isEventModalOpen && (
          <EventModal 
             categories={categories}
             onClose={() => setIsEventModalOpen(false)}
             onSave={(newEvent) => {
                 setEvents([...events, newEvent]);
                 setIsEventModalOpen(false);
                 toast.success("Đã thêm sự kiện");
             }}
          />
      )}
      <ToastContainer position="bottom-right" />
    </div>
  );
};

export default Dashboard;