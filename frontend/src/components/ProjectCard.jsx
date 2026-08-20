import React from "react";
import { Link } from "react-router-dom";
import { Card, ProgressBar, Badge } from "react-bootstrap";
import { FiFolder, FiCheckCircle, FiClock, FiPauseCircle } from "react-icons/fi";

export default function ProjectCard({ project }) {

  const statusMap = {
    completed: {
      icon: <FiCheckCircle />,
      variant: "success",
      label: "Terminé",
    },
    ongoing: {
      icon: <FiClock />,
      variant: "primary",
      label: "En cours",
    },
    on_hold: {
      icon: <FiPauseCircle />,
      variant: "secondary",
      label: "En pause",
    },
  };

  const status = statusMap[project.status] || statusMap.ongoing;

  return (
    <Card
      as={Link}
      to={`/projects/${project.id}`}
      className="h-100 text-decoration-none text-dark shadow-sm project-card"
    >
      <Card.Body className="d-flex flex-column">

        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-2">
          <FiFolder size={22} />
          <Badge bg={status.variant} className="d-flex align-items-center gap-1">
            {status.icon}
            {status.label}
          </Badge>
        </div>

        {/* Title */}
        <Card.Title className="mb-1">{project.name}</Card.Title>

        {/* Description */}
        <Card.Text className="text-muted small flex-grow-1">
          {project.description
            ? project.description.length > 90
              ? project.description.substring(0, 90) + "…"
              : project.description
            : "Aucune description"}
        </Card.Text>

        {/* Progress */}
        <ProgressBar
          now={project.progress ?? 0}
          label={`${project.progress ?? 0}%`}
          variant={project.status === "completed" ? "success" : "info"}
          animated={project.status === "ongoing"}
          striped={project.status === "ongoing"}
        />

      </Card.Body>
    </Card>
  );
}
