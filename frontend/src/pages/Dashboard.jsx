import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProjects, getAlerts, getRecommend, getRecommendReplan } from '../services/api';
import {
  FiFolder,
  FiCheckCircle,
  FiAlertTriangle,
  FiPlay,
  FiArrowRightCircle,
  FiAlertCircle, 
  FiCalendar   
} from "react-icons/fi";
import { Card, Row, Col, Container, Badge, ProgressBar, ListGroup, Spinner } from 'react-bootstrap';
import './dashboard.css';

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [recommendations, setRecommendations] = useState({});
  const [replans, setReplans] = useState({});
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [p, a] = await Promise.all([getProjects(), getAlerts()]);
      setProjects(p || []);
      setAlerts(a?.alerts || []);

      // Charger recommandations IA et replanification en parallèle
      const recPromises = p.map(proj => getRecommend(proj.id).catch(() => []));
      const replPromises = p.map(proj => getRecommendReplan(proj.id).catch(() => []));

      const recResults = await Promise.all(recPromises);
      const replResults = await Promise.all(replPromises);

      const recs = {};
      const repls = {};
      p.forEach((proj, idx) => {
        recs[proj.id] = Array.isArray(recResults[idx]) ? recResults[idx] : [];
        repls[proj.id] = Array.isArray(replResults[idx]) ? replResults[idx] : [];
      });

      setRecommendations(recs);
      setReplans(repls);
    } catch (e) {
      console.error("Erreur Dashboard:", e);
    } finally {
      setLoading(false);
    }
  }

  const translateStatus = (status) => {
    switch(status) {
      case 'completed': return 'Terminé';
      case 'ongoing': return 'En cours';
      case 'overdue': return 'En retard';
      default: return status;
    }
  }

  const stats = useMemo(() => {
    const total = projects.length;
    const completed = projects.filter(p => p.status === 'completed').length;
    const ongoing = projects.filter(p => p.status === 'ongoing').length;
    const overdue = projects.filter(p => p.status === 'overdue').length;
    const avgProgress = total
      ? Math.round(projects.reduce((sum, p) => sum + (p.progress || 0), 0) / total)
      : 0;
    return { total, completed, ongoing, overdue, avgProgress };
  }, [projects]);

  const healthLabel =
    stats.avgProgress >= 80 ? 'Excellente' :
    stats.avgProgress >= 50 ? 'Bonne' :
    stats.avgProgress >= 30 ? 'Moyenne' : 'Critique';

  const healthVariant =
    stats.avgProgress >= 80 ? 'success' :
    stats.avgProgress >= 50 ? 'primary' :
    stats.avgProgress >= 30 ? 'warning' : 'danger';

  if (loading) {
    return (
      <Container className="py-5 d-flex justify-content-center">
        <Spinner animation="border" variant="primary" />
      </Container>
    );
  }

  return (
    <Container fluid className="py-4">
      {/* Header */}
      <div className="mb-4">
        <h1 className="d-flex align-items-center gap-2">
          <FiFolder size={28} /> Dashboard
        </h1>
        <div className="text-muted">
          Vue d'ensemble intelligente de vos projets
        </div>
      </div>

      {/* KPI Cards */}
      <Row className="mb-4">
        {[{
          icon: <FiFolder size={36} className="text-primary me-3" />,
          label: "Projets",
          value: stats.total
        },{
          icon: <FiCheckCircle size={36} className="text-success me-3" />,
          label: "Terminés",
          value: stats.completed
        },{
          icon: <FiPlay size={36} className="text-info me-3" />,
          label: "En cours",
          value: stats.ongoing
        },{
          icon: <FiAlertTriangle size={36} className="text-danger me-3" />,
          label: "En retard",
          value: stats.overdue
        }].map((card, idx) => (
          <Col key={idx} md={3} sm={6} className="mb-3">
            <Card className="shadow-sm h-100 bg-gradient bg-light kpi-card">
              <Card.Body className="d-flex align-items-center">
                {card.icon}
                <div>
                  <Card.Subtitle className="text-muted">{card.label}</Card.Subtitle>
                  <Card.Title className="kpi-count">{card.value}</Card.Title>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Santé globale */}
      <Card className="mb-4 shadow-sm">
        <Card.Body className="d-flex justify-content-between align-items-center">
          <div>
            <h5 className="mb-1">Santé globale des projets</h5>
            <div className="text-muted">Progression moyenne : {stats.avgProgress} %</div>
          </div>
          <Badge bg={healthVariant} className="fs-6 px-3 py-2">{healthLabel}</Badge>
        </Card.Body>
      </Card>

   {/* Alertes projets en retard */}
    {alerts.length > 0 && (
      <Card className="mb-4 shadow-sm border-danger border-2">
        <Card.Header className="bg-danger text-white d-flex align-items-center gap-2">
          <FiAlertCircle size={20} />
          <span className="fw-bold">Projets en retard ({alerts.length})</span>
        </Card.Header>
        <ListGroup variant="flush">
          {alerts.map((a, idx) => {
            const endDate = a.end_date
              ? new Date(a.end_date).toLocaleDateString("fr-FR")
              : "N/A";
            return (
              <ListGroup.Item
                key={idx}
                className="d-flex justify-content-between align-items-center"
              >
                <div>
                  <span className="fw-semibold">{a.name}</span>
                  {a.reason === "many_high_priority_tasks" && (
                    <Badge bg="warning" className="ms-2">
                      {a.count} tâches critiques
                    </Badge>
                  )}
                </div>
                <div className="text-muted d-flex align-items-center gap-1">
                  <FiCalendar />
                  <small>{endDate}</small>
                </div>
              </ListGroup.Item>
            );
          })}
        </ListGroup>
      </Card>
    )}
      {/* Liste des projets */}
     <Row className="g-4">
  {projects.map(project => (
    <Col key={project.id} md={4} sm={6}>
      <Card
        className="shadow-lg h-100 project-card hover-scale"
        onClick={() => navigate(`/projects/${project.id}`)}
        style={{ cursor: 'pointer', transition: 'transform 0.3s ease' }}
      >
        <Card.Body>
          {/* Header Projet */}
          <div className="d-flex justify-content-between align-items-start mb-3">
            <div className="d-flex align-items-center gap-2">
              <FiFolder size={24} className="text-primary" />
              <h5 className="mb-0">{project.name}</h5>
            </div>
            <Badge 
              bg={
                project.status === 'completed' ? 'success' :
                project.status === 'overdue' ? 'danger' :
                'info'
              }
              className="px-3 py-2"
            >
              {translateStatus(project.status)}
            </Badge>
          </div>

          {/* Description */}
          <div className="mb-3 text-muted small">{project.description || 'Pas de description'}</div>

          {/* Progression */}
          <ProgressBar
            now={project.progress || 0}
            label={`${project.progress || 0}%`}
            className="mb-3 progress-bar-lg"
            variant={project.progress >= 80 ? 'success' :
                     project.progress >= 50 ? 'primary' :
                     project.progress >= 30 ? 'warning' : 'danger'}
            animated
            striped
          />

          {/* Recommandations IA */}
          {recommendations[project.id]?.length > 0 && (
            <Card className="mb-2 bg-light shadow-sm border-0">
              <Card.Body className="p-2">
                <h6 className="mb-2 text-primary d-flex align-items-center gap-2">
                  <FiCheckCircle /> Recommandations IA
                </h6>
                <ul className="mb-0 ps-3">
                  {recommendations[project.id].map((rec, i) => (
                    <li key={i}><FiArrowRightCircle className="me-1 text-secondary" /> {rec}</li>
                  ))}
                </ul>
              </Card.Body>
            </Card>
          )}

          {/* Replanification */}
          {replans[project.id]?.length > 0 && (
            <Card className="bg-light shadow-sm border-0">
              <Card.Body className="p-2">
                <h6 className="mb-2 text-warning d-flex align-items-center gap-2">
                  <FiAlertTriangle /> Replanification proposée
                </h6>
                <ul className="mb-0 ps-3">
                  {replans[project.id].map((rp, i) => (
                    <li key={i} className="mb-1">
                      <span className="d-block">
                        <strong>Jours restants:</strong> {rp.days_left} <br />
                        <strong>Progression:</strong> {rp.progress}%
                      </span>
                      {Array.isArray(rp.suggestions) && rp.suggestions.length > 0 && (
                        <ul className="ps-3 mt-1">
                          {rp.suggestions.map((s, j) => (
                            <li key={j}>
                              <FiArrowRightCircle className="me-1 text-secondary" /> {s}
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              </Card.Body>
            </Card>
          )}
        </Card.Body>
      </Card>
    </Col>
  ))}
</Row>
    </Container>
  );
}
