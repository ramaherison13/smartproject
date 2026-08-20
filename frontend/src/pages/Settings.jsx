import React, { useContext } from "react";
import { Container, Card, Button } from "react-bootstrap";
import { ThemeContext } from "../components/ThemeContext";

export default function Settings() {
  const { theme, toggleTheme } = useContext(ThemeContext);

  return (
    <Container fluid className="p-3">
      <h1 className="mb-1">Paramètres</h1>
      <small className="text-muted mb-3 d-block">Personnalisez votre application</small>

      <Card className="mb-3 shadow-sm">
        <Card.Body className="d-flex justify-content-between align-items-center">
          <div>
            <Card.Title>Apparence</Card.Title>
            <Card.Text className="text-muted">
              Basculer entre le thème clair et sombre
            </Card.Text>
          </div>
          <Button
            variant={theme === "light" ? "outline-secondary" : "dark"}
            onClick={toggleTheme}
          >
            {theme === "light" ? "Clair 🌞" : "Sombre 🌙"}
          </Button>
        </Card.Body>
      </Card>
    </Container>
  );
}
