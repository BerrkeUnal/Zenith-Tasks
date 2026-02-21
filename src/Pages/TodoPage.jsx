import { useState, useEffect } from 'react';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import confetti from 'canvas-confetti';
import TodoItem from '../Components/TodoItem';
import { initialTasks } from '../Interfaces/initialTasks';

function TodoPage() {
  const [tasks, setTasks] = useState(() => {
    const savedTasks = localStorage.getItem("our-todo-list");
    return savedTasks ? JSON.parse(savedTasks) : initialTasks;
  });

  const [newTaskText, setNewTaskText] = useState("");
  const [newTaskCategory, setNewTaskCategory] = useState("General");
  const [newTaskPriority, setNewTaskPriority] = useState("Medium");
  const [newTaskDate, setNewTaskDate] = useState(""); 
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const categories = ["General", "Software", "School", "Home", "Personal"];

  useEffect(() => {
    localStorage.setItem("our-todo-list", JSON.stringify(tasks));
  }, [tasks]);

  const triggerConfetti = () => {
    confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 }, colors: ['#0d6efd', '#20c997', '#ffc107'] });
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (newTaskText.trim() === "") return;
    const newTask = { 
        id: Date.now(), 
        text: newTaskText, 
        isCompleted: false, 
        category: newTaskCategory, 
        priority: newTaskPriority, 
        dueDate: newTaskDate 
    };
    setTasks([...tasks, newTask]);
    setNewTaskText("");
    setNewTaskDate("");
  };

  const handleEditTask = (id, newData) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, ...newData } : t));
  };

  const handleToggleComplete = (id) => {
    setTasks(prev => {
      const updated = prev.map(t => t.id === id ? { ...t, isCompleted: !t.isCompleted } : t);
      if (updated.find(t => t.id === id).isCompleted) triggerConfetti();
      return updated;
    });
  };

  // CLEAR COMPLETED TASKS FUNCTION
  const handleClearCompleted = () => {
    if (window.confirm("Are you sure you want to delete all completed tasks?")) {
      setTasks(tasks.filter(t => !t.isCompleted));
    }
  };

  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.isCompleted).length,
    percent: tasks.length ? Math.round((tasks.filter(t => t.isCompleted).length / tasks.length) * 100) : 0
  };

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.text.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === "all" ? true : filterStatus === "active" ? !task.isCompleted : task.isCompleted;
    return matchesSearch && matchesStatus;
  });

  const onDragEnd = (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    setTasks(prev => prev.map(t => t.id.toString() === draggableId ? { ...t, category: destination.droppableId } : t));
  };

  return (
    <div className="mt-4">
      {/* STATS DASHBOARD */}
      <div className="row g-3 mb-4 text-center">
        <div className="col-md-4"><div className="bg-body-tertiary p-3 rounded border shadow-sm"><h3>{stats.total}</h3><small>Total Tasks</small></div></div>
        <div className="col-md-4"><div className="bg-body-tertiary p-3 rounded border shadow-sm"><h3 className="text-success">{stats.completed}</h3><small>Completed</small></div></div>
        <div className="col-md-4"><div className="bg-body-tertiary p-3 rounded border shadow-sm"><h3 className="text-primary">{stats.percent}%</h3><div className="progress mt-2" style={{ height: '6px' }}><div className="progress-bar" style={{ width: `${stats.percent}%` }}></div></div></div></div>
      </div>

      {/* INPUT FORM */}
      <div className="card shadow-sm border-0 mb-4 p-4">
        <form onSubmit={handleAddTask} className="row g-3">
          <div className="col-lg-5">
            <label className="small text-secondary fw-bold mb-1">Task Description</label>
            <input type="text" className="form-control" placeholder="What's next?..." value={newTaskText} onChange={(e) => setNewTaskText(e.target.value)} />
          </div>
          <div className="col-lg-2 col-6">
            <label className="small text-secondary fw-bold mb-1">Priority</label>
            <select className="form-select" value={newTaskPriority} onChange={(e) => setNewTaskPriority(e.target.value)}>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
          <div className="col-lg-2 col-6">
            <label className="small text-secondary fw-bold mb-1">Due Date</label>
            <input type="date" className="form-control" value={newTaskDate} onChange={(e) => setNewTaskDate(e.target.value)} />
          </div>
          <div className="col-lg-3">
            <label className="small text-transparent mb-1 d-block">.</label>
            <button type="submit" className="btn btn-primary w-100 fw-bold">Add Task</button>
          </div>
        </form>
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="d-flex flex-wrap justify-content-between align-items-center bg-body-tertiary p-3 rounded gap-3 border shadow-sm mb-4">
        <input type="text" className="form-control w-auto flex-grow-1" placeholder="Search tasks..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        <div className="d-flex gap-2 align-items-center">
          <div className="btn-group shadow-sm">
            <button className={`btn btn-outline-primary btn-sm ${filterStatus === 'all' ? 'active' : ''}`} onClick={() => setFilterStatus('all')}>All</button>
            <button className={`btn btn-outline-primary btn-sm ${filterStatus === 'active' ? 'active' : ''}`} onClick={() => setFilterStatus('active')}>Active</button>
            <button className={`btn btn-outline-primary btn-sm ${filterStatus === 'completed' ? 'active' : ''}`} onClick={() => setFilterStatus('completed')}>Completed</button>
          </div>
          
          {/* CLEAR COMPLETED BUTTON */}
          {stats.completed > 0 && (
            <button onClick={handleClearCompleted} className="btn btn-outline-danger btn-sm fw-bold shadow-sm">
              Clear Completed ({stats.completed})
            </button>
          )}
        </div>
      </div>

      {/* KANBAN BOARD */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="row flex-nowrap overflow-auto pb-4">
          {categories.map(category => {
            const tasksInCategory = filteredTasks
              .filter(t => t.category === category)
              .sort((a, b) => {
                const priorityWeight = { High: 3, Medium: 2, Low: 1 };
                const pDiff = priorityWeight[b.priority] - priorityWeight[a.priority];
                if (pDiff !== 0) return pDiff;
                if (!a.dueDate && !b.dueDate) return 0;
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;
                return new Date(a.dueDate) - new Date(b.dueDate);
              });

            return (
              <div key={category} className="col-11 col-md-5 col-lg-3">
                <div className="bg-body-tertiary rounded p-3 h-100 border shadow-sm">
                  <h6 className="fw-bold text-uppercase border-bottom pb-2 mb-3">{category}</h6>
                  <Droppable droppableId={category}>
                    {(provided) => (
                      <div ref={provided.innerRef} {...provided.droppableProps} style={{ minHeight: '300px' }}>
                        {tasksInCategory.map((task, index) => (
                          <TodoItem key={task.id} task={task} index={index} searchQuery={searchQuery} onToggle={handleToggleComplete} onDelete={(id) => setTasks(tasks.filter(t=>t.id!==id))} onEdit={handleEditTask} />
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              </div>
            );
          })}
        </div>
      </DragDropContext>
    </div>
  );
}

export default TodoPage;