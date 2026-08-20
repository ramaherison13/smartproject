import React, { useEffect, useState } from 'react';
import { getProjects, createProject, deleteProject, updateProject } from '../services/api';
import { Card, Button, Modal, Form, Row, Col, Spinner } from 'react-bootstrap';
import ProjectCard from '../components/ProjectCard';
import { FiPlus, FiTrash2, FiFolder, FiEdit } from 'react-icons/fi';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const [currentProject, setCurrentProject] = useState(null);

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [status, setStatus] = useState('ongoing');

  useEffect(() => {
    loadProjects();
  }, []);

  async function loadProjects() {
    try {
      setLoading(true);
      const p = await getProjects();
      setProjects(p || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    if (!name.trim()) return alert('Nom requis');
    try {
      await createProject({
        name,
        description,
        start_date: startDate,
        end_date: endDate,
        status
      });

      setOpenCreate(false);
      resetFields();
      loadProjects();
    } catch (e) {
      console.error(e);
      alert("Impossible de créer le projet");
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Supprimer ce projet ?")) return;
    try {
      await deleteProject(id);
      loadProjects();
    } catch (e) {
      console.error(e);
      alert("Erreur suppression");
    }
  }

  function openEditModal(project) {
    setCurrentProject(project);
    setName(project.name);
    setDescription(project.description || '');
    setStartDate(project.start_date || '');
    setEndDate(project.end_date || '');
    setStatus(project.status || 'ongoing');
    setOpenEdit(true);
  }

  async function handleEdit(e) {
    e.preventDefault();
    if (!name.trim()) return alert("Nom requis");

    try {
      await updateProject(currentProject.id, {
        name,
        description,
        start_date: startDate,
        end_date: endDate,
        status
      });

      setOpenEdit(false);
      resetFields();
      setCurrentProject(null);
      loadProjects();
    } catch (e) {
      console.error(e);
      alert("Erreur lors de la mise à jour");
    }
  }

  function resetFields() {
    setName('');
    setDescription('');
    setStartDate('');
    setEndDate('');
    setStatus('ongoing');
  }

  return (
    <div className="container py-4">

      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex align-items-center gap-2">
          <FiFolder size={26} />
          <h1 className="h3 mb-0">Projets</h1>
        </div>
        <Button variant="primary" onClick={() => setOpenCreate(true)}>
          <FiPlus size={16} className="me-1" /> Nouveau Projet
        </Button>
      </div>

      {/* Grid des projets */}
      {loading ? (
        <div className="text-center">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : projects.length === 0 ? (
        <div className="text-muted text-center">Aucun projet pour le moment</div>
      ) : (
        <Row xs={1} sm={2} md={3} lg={4} className="g-4">
          {projects.map(p => (
            <Col key={p.id}>
              <Card className="h-100 shadow-sm">
                <ProjectCard project={p} />
                <Card.Footer className="d-flex justify-content-between">
                  <Button variant="outline-warning" size="sm" onClick={() => openEditModal(p)}>
                    <FiEdit size={14} /> Modifier
                  </Button>
                  <Button variant="outline-danger" size="sm" onClick={() => handleDelete(p.id)}>
                    <FiTrash2 size={14} /> Supprimer
                  </Button>
                </Card.Footer>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {/* Modal création */}
      <Modal show={openCreate} onHide={() => setOpenCreate(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Créer un projet</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCreate}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Nom du projet</Form.Label>
              <Form.Control
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Ex : Plateforme SmartProject"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={description}
                onChange={e => setDescription(e.target.value)}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Date de début</Form.Label>
              <Form.Control
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Date de fin</Form.Label>
              <Form.Control
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Statut</Form.Label>
              <Form.Select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="ongoing">En cours</option>
                <option value="completed">Terminé</option>
                <option value="on_hold">En pause</option>
              </Form.Select>
            </Form.Group>

          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setOpenCreate(false)}>Annuler</Button>
            <Button variant="primary" type="submit"><FiPlus className="me-1" /> Créer</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Modal édition */}
      <Modal show={openEdit} onHide={() => setOpenEdit(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Modifier le projet</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleEdit}>
          <Modal.Body>

            <Form.Group className="mb-3">
              <Form.Label>Nom du projet</Form.Label>
              <Form.Control
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={description}
                onChange={e => setDescription(e.target.value)}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Date de début</Form.Label>
              <Form.Control
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Date de fin</Form.Label>
              <Form.Control
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Statut</Form.Label>
              <Form.Select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="ongoing">En cours</option>
                <option value="completed">Terminé</option>
                <option value="on_hold">En pause</option>
              </Form.Select>
            </Form.Group>

          </Modal.Body>

          <Modal.Footer>
            <Button variant="secondary" onClick={() => setOpenEdit(false)}>Annuler</Button>
            <Button variant="success" type="submit"><FiEdit className="me-1" /> Enregistrer</Button>
          </Modal.Footer>

        </Form>
      </Modal>

    </div>
  );
}
