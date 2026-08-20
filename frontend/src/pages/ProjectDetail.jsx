import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Button,
  Modal,
  Form,
  Badge,
  Row,
  Col,
  Spinner
} from 'react-bootstrap';

import TaskList from '../components/TaskList';
import {
  getProject,
  createTask,
  updateTask,
  deleteTask,
  getUsers
} from '../services/api';

export default function ProjectDetail() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  /* ===========================
     STATES PRINCIPAUX
  ============================ */
  const [project, setProject] = useState(null);
  const [users, setUsers] = useState([]);
  const [loadingAction, setLoadingAction] = useState(false);

  /* ===========================
     MODALS
  ============================ */
  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);

  /* ===========================
     AJOUT TÂCHE
  ============================ */
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('');
  const [duration, setDuration] = useState(1);
  const [priority, setPriority] = useState('medium');
  const [assignedUserId, setAssignedUserId] = useState('');

  /* ===========================
     ÉDITION TÂCHE
  ============================ */
  const [editingTask, setEditingTask] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editStartDate, setEditStartDate] = useState('');
  const [editDuration, setEditDuration] = useState(1);
  const [editPriority, setEditPriority] = useState('medium');
  const [editAssignedUserId, setEditAssignedUserId] = useState('');

  /* ===========================
     OUTILS
  ============================ */
  const computeEndDate = (start, dur) => {
    const startStr = start || new Date().toISOString().slice(0, 10);
    const startD = new Date(startStr);
    if (isNaN(startD)) return '';
    const endD = new Date(startD);
    endD.setDate(startD.getDate() + parseInt(dur || 1));
    return endD.toISOString().slice(0, 10);
  };

  const getProjectStatus = () => {
    if (!project?.tasks || project.tasks.length === 0) {
      return { label: 'En cours', variant: 'primary' };
    }

    const allDone = project.tasks.every(
      task => task.status === 'done'
    );

    return allDone
      ? { label: 'Terminé', variant: 'success' }
      : { label: 'En cours', variant: 'primary' };
  };

  /* ===========================
     CHARGEMENT DES DONNÉES
  ============================ */
  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    if (users.length > 0) {
      loadProject();
    }
  }, [projectId, users]);

  async function loadUsers() {
    try {
      const list = await getUsers();
      setUsers(list || []);
    } catch (e) {
      console.error('Erreur chargement utilisateurs', e);
    }
  }

  async function loadProject() {
    try {
      const p = await getProject(projectId);

      if (p.tasks && users.length > 0) {
        p.tasks = p.tasks.map(task => ({
          ...task,
          start_date: task.start_date || new Date().toISOString().slice(0, 10),
          duration_days: task.duration_days || 1,
          end_date_computed: computeEndDate(
            task.start_date,
            task.duration_days
          ),
          assigned_user: task.assignee_id
            ? users.find(u => u.id === task.assignee_id) || null
            : null
        }));
      }

      setProject(p);
    } catch (e) {
      console.error('Erreur chargement projet', e);
    }
  }

  /* ===========================
     AJOUT TÂCHE
  ============================ */
  async function handleAddTask(e) {
    e.preventDefault();

    if (!title.trim()) {
      alert('Titre requis');
      return;
    }

    try {
      setLoadingAction(true);

      await createTask({
        title: title.trim(),
        project_id: project.id,
        start_date: startDate || new Date().toISOString().slice(0, 10),
        due_date: computeEndDate(startDate, duration),
        priority,
        assignee_id: assignedUserId ? parseInt(assignedUserId) : null
      });

      setTitle('');
      setStartDate('');
      setDuration(1);
      setPriority('medium');
      setAssignedUserId('');
      setOpenAdd(false);

      await loadProject();
    } catch (err) {
      console.error(err);
      alert('Erreur lors de la création');
    } finally {
      setLoadingAction(false);
    }
  }

  /* ===========================
     ÉDITION TÂCHE
  ============================ */
  function openEditModal(task) {
    setEditingTask(task);
    setEditTitle(task.title || '');
    setEditStartDate(task.start_date);
    setEditDuration(task.duration_days || 1);
    setEditPriority(task.priority || 'medium');
    setEditAssignedUserId(task.assignee_id?.toString() || '');
    setOpenEdit(true);
  }

  async function handleEditSubmit(e) {
    e.preventDefault();
    if (!editingTask) return;

    try {
      setLoadingAction(true);

      await updateTask(editingTask.id, {
  title: editTitle.trim(),
  start_date: editStartDate,
  duration_days: parseInt(editDuration),
  due_date: computeEndDate(editStartDate, editDuration), // <-- ajouter
  priority: editPriority,
  assignee_id: editAssignedUserId ? parseInt(editAssignedUserId) : null
});


      setOpenEdit(false);
      setEditingTask(null);
      await loadProject();
    } catch (err) {
      console.error(err);
      alert('Erreur lors de la mise à jour');
    } finally {
      setLoadingAction(false);
    }
  }

  /* ===========================
     ACTIONS TÂCHES
  ============================ */
  async function handleChangeStatus(taskId, newStatus) {
    try {
      setLoadingAction(true);
      await updateTask(taskId, { status: newStatus });
      await loadProject();
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAction(false);
    }
  }

  async function handleChangePriority(taskId, newPriority) {
    try {
      setLoadingAction(true);
      await updateTask(taskId, { priority: newPriority });
      await loadProject();
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAction(false);
    }
  }

  async function handleDeleteTask(id) {
    if (!window.confirm('Supprimer cette tâche ?')) return;

    try {
      setLoadingAction(true);
      await deleteTask(id);
      await loadProject();
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAction(false);
    }
  }

  /* ===========================
     RENDER
  ============================ */
  if (!project) {
    return (
      <div className="container py-5 text-center">
        <Spinner animation="border" /> Chargement...
      </div>
    );
  }

  return (
    <div className="container py-4">

      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h2>{project.name}</h2>
          <div className="text-muted">{project.description}</div>
        </div>
        <Button
          variant="outline-secondary"
          onClick={() => navigate('/projects')}
        >
          Retour
        </Button>
      </div>

      <Card className="mb-4">
        <Card.Body>
          <Row>
            <Col md={3}>
              <strong>Début :</strong> {project.start_date || '—'}
            </Col>
            <Col md={3}>
              <strong>Fin :</strong> {project.end_date || '—'}
            </Col>
            <Col md={3}>
              <strong>Statut :</strong>{' '}
              <Badge bg={getProjectStatus().variant}>
                {getProjectStatus().label}
              </Badge>
            </Col>
            <Col md={3}>
              <strong>Progression :</strong> {project.progress ?? 0}%
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <TaskList
        tasks={project.tasks || []}
        onEdit={openEditModal}
        onDelete={handleDeleteTask}
        onChangeStatus={handleChangeStatus}
        onChangePriority={handleChangePriority}
        loadingAction={loadingAction}
      />

      <div className="mt-3">
        <Button onClick={() => setOpenAdd(true)}>
          + Ajouter une tâche
        </Button>
      </div>

      {/* ================= MODALS ================= */}

      {/* AJOUT */}
      <Modal show={openAdd} onHide={() => setOpenAdd(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Ajouter une tâche</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleAddTask}>
          <Modal.Body>

            <Form.Group className="mb-3">
              <Form.Label>Titre</Form.Label>
              <Form.Control
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Date de début</Form.Label>
              <Form.Control
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Durée (jours)</Form.Label>
              <Form.Control
                type="number"
                min={1}
                value={duration}
                onChange={e => setDuration(e.target.value)}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Fin calculée</Form.Label>
              <Form.Control
                value={computeEndDate(startDate, duration)}
                readOnly
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Priorité</Form.Label>
              <Form.Select
                value={priority}
                onChange={e => setPriority(e.target.value)}
              >
                <option value="low">Basse</option>
                <option value="medium">Moyenne</option>
                <option value="high">Haute</option>
              </Form.Select>
            </Form.Group>

            <Form.Group>
              <Form.Label>Assigné à</Form.Label>
              <Form.Select
                value={assignedUserId}
                onChange={e => setAssignedUserId(e.target.value)}
              >
                <option value="">— Aucun —</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.username}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setOpenAdd(false)}>
              Annuler
            </Button>
            <Button type="submit" disabled={loadingAction}>
              Créer
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* ÉDITION */}
      <Modal show={openEdit} onHide={() => setOpenEdit(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Modifier la tâche</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleEditSubmit}>
          <Modal.Body>

            <Form.Group className="mb-3">
              <Form.Label>Titre</Form.Label>
              <Form.Control
                value={editTitle}
                onChange={e => setEditTitle(e.target.value)}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Date de début</Form.Label>
              <Form.Control
                type="date"
                value={editStartDate}
                onChange={e => setEditStartDate(e.target.value)}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Durée (jours)</Form.Label>
              <Form.Control
                type="number"
                min={1}
                value={editDuration}
                onChange={e => setEditDuration(e.target.value)}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Fin calculée</Form.Label>
              <Form.Control
                value={computeEndDate(editStartDate, editDuration)}
                readOnly
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Priorité</Form.Label>
              <Form.Select
                value={editPriority}
                onChange={e => setEditPriority(e.target.value)}
              >
                <option value="low">Basse</option>
                <option value="medium">Moyenne</option>
                <option value="high">Haute</option>
              </Form.Select>
            </Form.Group>

            <Form.Group>
              <Form.Label>Assigné à</Form.Label>
              <Form.Select
                value={editAssignedUserId}
                onChange={e => setEditAssignedUserId(e.target.value)}
              >
                <option value="">— Aucun —</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.username}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setOpenEdit(false)}>
              Annuler
            </Button>
            <Button variant="success" type="submit" disabled={loadingAction}>
              Enregistrer
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

    </div>
  );
}
