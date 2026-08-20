import React, { useState } from 'react';
import TaskItem from './TaskItem';

export default function TaskList({
  tasks = [],
  onEdit,
  onDelete,
  onChangeStatus,
  onChangePriority,
  loadingAction = false
}) {

  const [isCompleteProject, setCompleteProject ]= useState(false)
  const [nbTache, setNbTache]=useState(0)
  if (!tasks || tasks.length === 0) return <div className="card small">Aucune tâche</div>;

  function testCompletProjet(nb, status){
    const i = 0
    while(i < nb){
      if(status != 'done'){
        setCompleteProject(false)
        break;
      }
      else {
        setCompleteProject(true)
      }
    }
  }
  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>Tâches</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {tasks.map( task => (
          <TaskItem
            key={task.id}
            task={task}
            onEdit={() => onEdit && onEdit(task)}
            onDelete={() => onDelete && onDelete(task.id)}
            onChangeStatus={(newStatus) => onChangeStatus && onChangeStatus(task.id, newStatus)}
            onChangePriority={(newPriority) => onChangePriority && onChangePriority(task.id, newPriority)}
            loading={loadingAction}
          />
        ))
      
      
      }
      </div>
    </div>
  );
}
