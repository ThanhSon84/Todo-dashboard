import { useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import api from '../services/api';
import TaskModal from './TaskModal';
import { format, isPast } from 'date-fns';

const TaskBoard = ({ categories, tasks, setTasks, allTasks }) => {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [addingToCategory, setAddingToCategory] = useState(null);

  const handleDragEnd = async (result) => {
    if (!result.destination) return;

    const { source, destination, draggableId } = result;

    if (source.droppableId !== destination.droppableId) {
        const task = tasks.find(t => t.id.toString() === draggableId);
        const newCategoryId = parseInt(destination.droppableId);
        
        const updatedTasks = allTasks.map(t => 
            t.id === task.id ? { ...t, category_id: newCategoryId } : t
        );
        setTasks(updatedTasks);

        try {
            await api.updateTask(task.id, { ...task, category_id: newCategoryId });
        } catch(err) {
            console.error('Failed to update task category', err);
            // Revert on failure could be implemented here
        }
    }
  };

  const handleAddTask = async (categoryId) => {
      if(!newTaskTitle.trim()) return;
      try {
          const newTask = await api.createTask({
              title: newTaskTitle,
              category_id: categoryId,
              priority: 'medium'
          });
          setTasks([...allTasks, newTask]);
          setNewTaskTitle('');
          setAddingToCategory(null);
      } catch (err) {
          console.error('Failed to create task', err);
      }
  }

  const handleDeleteTask = async (id) => {
      try {
          await api.deleteTask(id);
          setTasks(allTasks.filter(t => t.id !== id));
      } catch(err) {
          console.error(err);
      }
  }

  const toggleComplete = async (task) => {
      try {
          const updatedTask = { ...task, completed: !task.completed };
          await api.updateTask(task.id, updatedTask);
          setTasks(allTasks.map(t => t.id === task.id ? updatedTask : t));
      } catch(err) {
          console.error(err);
      }
  }

  const [editingTask, setEditingTask] = useState(null);

  const openTaskModal = (task) => {
      setEditingTask(task);
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 h-full">
        {categories.map((category) => {
          const categoryTasks = tasks.filter(t => t.category_id === category.id);

          return (
            <div key={category.id} className="bg-gray-200 dark:bg-gray-700 p-4 rounded-lg flex flex-col h-full overflow-hidden">
              <h2 className="font-bold mb-4">{category.name} ({categoryTasks.length})</h2>
              
              <Droppable droppableId={category.id.toString()}>
                {(provided) => (
                  <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className="flex-1 overflow-y-auto min-h-[100px]"
                  >
                    {categoryTasks.length === 0 ? (
                        <p className="text-sm text-gray-500 italic mb-2">Không có task trong nhóm này</p>
                    ) : null}
                    {categoryTasks.map((task, index) => (
                      <Draggable key={task.id} draggableId={task.id.toString()} index={index}>
                        {(provided) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={`bg-white dark:bg-gray-800 p-3 mb-2 rounded shadow flex justify-between items-start ${task.completed ? 'opacity-50 line-through' : ''}`}
                          >
                            <div className="flex items-start gap-2">
                                <input type="checkbox" checked={task.completed} onChange={() => toggleComplete(task)} className="mt-1" />
                                <div className="cursor-pointer" onClick={() => openTaskModal(task)}>
                                    <p className="text-sm hover:underline">{task.title}</p>
                                    {task.start_time && (
                                        <p className="text-xs mt-1 text-blue-500">
                                            Bắt đầu: {format(new Date(task.start_time), 'dd/MM HH:mm')}
                                        </p>
                                    )}
                                    {task.due_at && (
                                        <p className={`text-xs mt-1 ${!task.completed && isPast(new Date(task.due_at)) ? 'text-red-500 font-bold' : 'text-gray-500'}`}>
                                            Hạn: {format(new Date(task.due_at), 'dd/MM HH:mm')}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <button onClick={(e) => { e.stopPropagation(); handleDeleteTask(task.id); }} className="text-red-500 text-xs self-start">Del</button>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
              
              {addingToCategory === category.id ? (
                  <div className="mt-2">
                      <input 
                        autoFocus
                        className="w-full p-2 text-sm rounded border mb-2 dark:bg-gray-800 dark:border-gray-600" 
                        placeholder="Task title..." 
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddTask(category.id)}
                      />
                      <div className="flex gap-2">
                        <button onClick={() => handleAddTask(category.id)} className="bg-blue-500 text-white text-xs px-2 py-1 rounded">Add</button>
                        <button onClick={() => {setAddingToCategory(null); setNewTaskTitle('')}} className="bg-gray-400 text-white text-xs px-2 py-1 rounded">Cancel</button>
                      </div>
                  </div>
              ) : (
                  <button onClick={() => setAddingToCategory(category.id)} className="mt-2 text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200">+ Thêm task nhanh</button>
              )}
            </div>
          );
        })}
      </div>

      {editingTask && (
           <TaskModal 
              task={editingTask} 
              categories={categories} 
              onClose={() => setEditingTask(null)}
              onSave={(updatedTask) => {
                  setTasks(allTasks.map(t => t.id === updatedTask.id ? updatedTask : t));
                  setEditingTask(null);
              }}
           />
      )}
    </DragDropContext>
  );
};

export default TaskBoard;