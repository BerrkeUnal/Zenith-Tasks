import { useState } from 'react';
import { Draggable } from '@hello-pangea/dnd';

function TodoItem({ task, index, onDelete, onEdit, onToggle, searchQuery }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    text: task.text,
    dueDate: task.dueDate || "",
    priority: task.priority || "Medium"
  });

  const handleSave = () => {
    if (editData.text.trim() === "") return;
    onEdit(task.id, editData); 
    setIsEditing(false);
  };

  const getHighlightedText = (text, highlight) => {
    if (!highlight.trim()) return text;
    const parts = text.split(new RegExp(`(${highlight})`, 'gi'));
    return parts.map((part, i) => 
      part.toLowerCase() === highlight.toLowerCase() 
        ? <mark key={i} style={{ padding: '0', backgroundColor: '#ffc107', borderRadius: '2px' }}>{part}</mark> 
        : part
    );
  };

  const getUrgencyClass = () => {
    if (task.isCompleted || !task.dueDate) return "border-0";
    const today = new Date().setHours(0, 0, 0, 0);
    const deadline = new Date(task.dueDate).setHours(0, 0, 0, 0);
    if (deadline < today) return "border-start border-danger border-4";
    if (deadline === today) return "border-start border-warning border-4";
    return "border-0";
  };

  const priorityColors = {
    High: "bg-danger",
    Medium: "bg-warning text-dark",
    Low: "bg-info text-dark"
  };

  return (
    <Draggable draggableId={task.id.toString()} index={index}>
      {(provided) => (
        <div 
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`card shadow-sm mb-2 ${getUrgencyClass()} ${task.isCompleted ? 'bg-body-secondary opacity-75' : 'bg-body'}`}
        >
          <div className="card-body p-3">
            <div className="d-flex justify-content-between align-items-start mb-2">
              <input 
                className="form-check-input mt-1" 
                type="checkbox" 
                checked={task.isCompleted} 
                onChange={() => onToggle(task.id)} 
              />
              <div className="d-flex gap-1">
                {!isEditing && (
                  <span className={`badge ${priorityColors[task.priority]} p-1 px-2`} style={{ fontSize: '0.65rem' }}>
                    {task.priority}
                  </span>
                )}
                <button className="btn btn-link text-secondary p-0 px-1" onClick={() => isEditing ? handleSave() : setIsEditing(true)}>
                  <small>{isEditing ? 'Save' : '✎'}</small>
                </button>
                <button className="btn btn-link text-danger p-0 px-1" onClick={() => onDelete(task.id)}><small>✗</small></button>
              </div>
            </div>

            {isEditing ? (
              <div className="edit-form d-flex flex-column gap-2">
                <textarea 
                  className="form-control form-control-sm" 
                  value={editData.text} 
                  onChange={(e) => setEditData({...editData, text: e.target.value})}
                  autoFocus
                />
                <div className="d-flex gap-1">
                   <div className="flex-grow-1">
                     <small className="d-block text-secondary" style={{fontSize: '0.6rem'}}>Due Date:</small>
                     <input type="date" className="form-control form-control-sm" value={editData.dueDate} onChange={(e) => setEditData({...editData, dueDate: e.target.value})} />
                   </div>
                   <div>
                     <small className="d-block text-secondary" style={{fontSize: '0.6rem'}}>Priority:</small>
                     <select className="form-select form-select-sm" value={editData.priority} onChange={(e) => setEditData({...editData, priority: e.target.value})}>
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                     </select>
                   </div>
                </div>
              </div>
            ) : (
              <p className={`card-text mb-1 ${task.isCompleted ? 'text-secondary text-decoration-line-through' : 'text-body'}`} style={{ fontSize: '0.9rem' }}>
                {getHighlightedText(task.text, searchQuery)}
              </p>
            )}

            {!isEditing && task.dueDate && (
              <div className="mt-2 pt-2 border-top border-light-subtle">
                <small className="text-secondary" style={{ fontSize: '0.7rem' }}>📅 Due: {task.dueDate}</small>
              </div>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
}

export default TodoItem;