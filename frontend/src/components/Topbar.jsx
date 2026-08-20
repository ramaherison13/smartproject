import React, { useContext } from "react";
import { Button, Dropdown, Container } from "react-bootstrap";
import { ThemeContext } from "./ThemeContext"; // chemin correct

export default function Topbar() {
  const { theme, toggleTheme } = useContext(ThemeContext);

  return (
    <div className={`shadow-sm py-2 px-3 mb-3 ${theme === "light" ? "bg-light text-dark" : "bg-dark text-light"}`}>
      <Container fluid className="d-flex justify-content-between align-items-center">
        <h5 className="mb-0">SmartProject</h5>

        <div className="d-flex align-items-center gap-3">
          <Button
            variant={theme === "light" ? "outline-secondary" : "secondary"}
            size="sm"
            onClick={toggleTheme}
          >
            {theme === "light" ? "🌞 Clair" : "🌙 Sombre"}
          </Button>

          <Dropdown align="end">
            <Dropdown.Toggle
              variant={theme === "light" ? "light" : "dark"}
              id="dropdown-user"
              className="d-flex align-items-center gap-2"
            >
              <div
                className="rounded-circle bg-primary text-white d-flex justify-content-center align-items-center"
                style={{ width: 32, height: 32 }}
              >
                M
              </div>
              <div className="d-none d-md-block text-start">
                <div>Mahery</div>
                <small className="text-muted">Admin</small>
              </div>
            </Dropdown.Toggle>

            <Dropdown.Menu className={theme === "dark" ? "bg-dark text-light" : ""}>
              <Dropdown.Item href="#" className={theme === "dark" ? "text-light" : ""}>Profil</Dropdown.Item>
              <Dropdown.Divider className={theme === "dark" ? "bg-light" : ""} />
              <Dropdown.Item href="#" className={theme === "dark" ? "text-light" : ""}>Déconnexion</Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </div>
      </Container>
    </div>
  );
}
