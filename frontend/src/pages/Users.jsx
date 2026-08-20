import React, { useEffect, useState } from 'react';
import { getUsers, createUser, deleteUser, updateUser } from '../services/api';
import { Modal, Button, Form, Table, Badge } from 'react-bootstrap';
import { PencilSquare, Trash, PlusCircle } from 'react-bootstrap-icons';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('user');
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    try {
      const u = await getUsers();
      setUsers(u || []);
    } catch (e) { console.error(e); }
  }

  async function handleCreate(e) {
    e.preventDefault();
    if (!username || !email) return alert('Nom et email requis');
    try {
      await createUser({ username, email, role });
      resetForm();
      setOpenCreate(false);
      loadUsers();
    } catch (e) {
      console.error(e);
      alert('Erreur création');
    }
  }

  function openEditModal(user) {
    setCurrentUser(user);
    setUsername(user.username);
    setEmail(user.email);
    setRole(user.role || 'user');
    setOpenEdit(true);
  }

  async function handleEdit(e) {
    e.preventDefault();
    if (!username || !email) return alert('Nom et email requis');
    try {
      await updateUser(currentUser.id, { username, email, role });
      resetForm();
      setOpenEdit(false);
      loadUsers();
    } catch (e) {
      console.error(e);
      alert('Erreur mise à jour');
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Supprimer cet utilisateur ?')) return;
    try {
      await deleteUser(id);
      loadUsers();
    } catch (e) {
      console.error(e);
      alert('Erreur suppression');
    }
  }

  function resetForm() {
    setUsername('');
    setEmail('');
    setRole('user');
    setCurrentUser(null);
  }

  const roleBadge = (role) => {
    switch(role) {
      case 'admin': return <Badge bg="danger">Admin</Badge>;
      case 'manager': return <Badge bg="warning" text="dark">Manager</Badge>;
      default: return <Badge bg="secondary">User</Badge>;
    }
  }

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h3 text-primary">Gestion des Utilisateurs</h1>
        <Button variant="success" onClick={() => setOpenCreate(true)}>
          <PlusCircle className="me-1" /> Ajouter
        </Button>
      </div>

      <Table striped bordered hover responsive className="shadow rounded">
        <thead className="table-dark">
          <tr>
            <th>Nom</th>
            <th>Email</th>
            <th>Rôle</th>
            <th className="text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.length === 0 && (
            <tr>
              <td colSpan="4" className="text-center text-muted">Aucun utilisateur</td>
            </tr>
          )}
          {users.map(u => (
            <tr key={u.id} className="align-middle">
              <td>{u.username}</td>
              <td>{u.email}</td>
              <td>{roleBadge(u.role)}</td>
              <td className="text-center">
                <Button
                  variant="outline-info"
                  size="sm"
                  className="me-2"
                  onClick={() => openEditModal(u)}
                >
                  <PencilSquare /> Modifier
                </Button>
                <Button
                  variant="outline-danger"
                  size="sm"
                  onClick={() => handleDelete(u.id)}
                >
                  <Trash /> Supprimer
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      {/* Modal Création */}
      <Modal show={openCreate} onHide={() => setOpenCreate(false)} centered>
        <Modal.Header closeButton className="bg-success text-white">
          <Modal.Title>Ajouter utilisateur</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCreate}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Nom</Form.Label>
              <Form.Control
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Nom complet"
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="email@example.com"
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Rôle</Form.Label>
              <Form.Select value={role} onChange={e => setRole(e.target.value)}>
                <option value="admin">Administrateur</option>
                <option value="manager">Manager</option>
                <option value="user">Utilisateur</option>
              </Form.Select>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setOpenCreate(false)}>Annuler</Button>
            <Button variant="success" type="submit">Créer</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Modal Édition */}
      <Modal show={openEdit} onHide={() => setOpenEdit(false)} centered>
        <Modal.Header closeButton className="bg-info text-white">
          <Modal.Title>Modifier utilisateur</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleEdit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Nom</Form.Label>
              <Form.Control
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Rôle</Form.Label>
              <Form.Select value={role} onChange={e => setRole(e.target.value)}>
                <option value="admin">Administrateur</option>
                <option value="manager">Manager</option>
                <option value="user">Utilisateur</option>
              </Form.Select>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setOpenEdit(false)}>Annuler</Button>
            <Button variant="info" type="submit">Enregistrer</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}
