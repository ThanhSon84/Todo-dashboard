import { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import api from '../services/api';
import { toast } from 'react-toastify';
import { format, isSameDay } from 'date-fns';

const Sidebar = ({ events = [] }) => {
    const [selectedDate, setSelectedDate] = useState(new Date());

    const handleDateClick = (value) => {
        setSelectedDate(value);
    }

    const eventsOnSelectedDate = events.filter(e => isSameDay(new Date(e.start_time), selectedDate));

    return (
        <aside className="w-64 bg-white dark:bg-gray-800 shadow-md flex flex-col p-4 border-r dark:border-gray-700 h-full overflow-hidden">
            <h2 className="font-bold text-lg mb-4">Lịch & Sự kiện</h2>
            <div className="mb-4 overflow-hidden">
                <Calendar 
                    className="w-full text-sm rounded shadow-sm border-0 dark:bg-gray-700 dark:text-white" 
                    onChange={handleDateClick}
                    value={selectedDate}
                    tileContent={({ date, view }) => {
                        if (view === 'month') {
                            const hasEvent = events.some(e => isSameDay(new Date(e.start_time), date));
                            return hasEvent ? <div className="w-2 h-2 bg-blue-500 rounded-full mx-auto mt-1"></div> : null;
                        }
                    }}
                />
            </div>
            
            <div className="flex-1 overflow-y-auto">
                <h3 className="font-bold text-sm mb-2">Sự kiện ngày {format(selectedDate, 'dd/MM')}:</h3>
                {eventsOnSelectedDate.length === 0 ? (
                    <p className="text-xs text-gray-500 italic">Không có sự kiện.</p>
                ) : (
                    eventsOnSelectedDate.map(e => (
                        <div key={e.id} className="text-xs bg-blue-100 dark:bg-blue-900 p-2 mb-1 rounded">
                            <span className="font-bold">{format(new Date(e.start_time), 'HH:mm')}</span> - {e.title}
                        </div>
                    ))
                )}
            </div>
        </aside>
    )
}

export default Sidebar;