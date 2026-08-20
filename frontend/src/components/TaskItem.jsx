import React from "react";
import { Badge, Button } from "react-bootstrap";
import { FiEdit, FiTrash2 } from "react-icons/fi";

export default function TaskItem({
  task,
  onEdit,
  onDelete,
  onChangeStatus,
  onChangePriority,
  loading = false
}) {
  const assignedLabel = task.assigned_user
    ? `${task.assigned_user.username}${task.assigned_user.email ? ` (${task.assigned_user.email})` : ""}`
    : "—";

  const statusVariant = {
    todo: "secondary",
    doing: "primary",
    done: "success"
  };

  const priorityVariant = {
    low: "success",
    medium: "warning",
    high: "danger"
  };

  return (
    <div className="task-card shadow-sm p-3 mb-3 rounded d-flex justify-content-between align-items-center hover-scale"
         style={{ background: "#fff", transition: "transform 0.2s", border: "1px solid #e3e3e3" }}>
      
      {/* Informations principales */}
      <div className="task-info d-flex flex-column flex-grow-1">
        <div className="fw-bold mb-1">{task.title}</div>

        <div className="d-flex flex-wrap gap-2 mb-1">
          <Badge bg={statusVariant[task.status]}>
            {task.status === "todo" ? "À faire" : task.status === "doing" ? "En cours" : "Terminé"}
          </Badge>
          <Badge bg={priorityVariant[task.priority]}>
            {task.priority === "low" ? "Faible" : task.priority === "medium" ? "Moyenne" : "Haute"}
          </Badge>
        </div>

        <div className="small text-muted">
          Début : {task.start_date || "—"} <br />
          Fin : {task.due_date || "—"} <br />
          Assigné à : {assignedLabel}
        </div>
      </div>

      {/* Actions */}
      <div className="task-actions d-flex flex-column align-items-end gap-2">
        <select 
          className="form-select form-select-sm"
          value={task.status}
          onChange={e => onChangeStatus && onChangeStatus(e.target.value)}
          disabled={loading}
        >
          <option value="todo">À faire</option>
          <option value="doing">En cours</option>
          <option value="done">Terminé</option>
        </select>

        <select 
          className="form-select form-select-sm"
          value={task.priority}
          onChange={e => onChangePriority && onChangePriority(e.target.value)}
          disabled={loading}
        >
          <option value="low">Faible</option>
          <option value="medium">Moyenne</option>
          <option value="high">Haute</option>
        </select>

        <div className="d-flex gap-1 mt-1">
          <Button variant="outline-primary" size="sm" onClick={onEdit} disabled={loading}>
            Modifier <FiEdit />
          </Button>
          <Button variant="outline-danger" size="sm" onClick={onDelete} disabled={loading}>
            Supprimer <FiTrash2 />
          </Button>
        </div>
      </div>
    </div>
  );
}
