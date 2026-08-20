import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Navbar, Nav, Container, NavDropdown, Badge } from "react-bootstrap";
import { FiHome, FiFolder, FiUsers, FiSettings, FiUser } from "react-icons/fi";

export default function AppNavbar() {
  const loc = useLocation();
  const [expanded, setExpanded] = useState(false);

  const isActive = (path) => loc.pathname === path || loc.pathname.startsWith(path);

  const linkStyle = (active) => ({
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontWeight: active ? 600 : 500,
    color: active ? "#0d6efd" : "#495057",
    transition: "all 0.2s",
  });

  const iconStyle = (active) => ({
    color: active ? "#0d6efd" : "#6c757d",
  });

  return (
    <Navbar
      expand="lg"
      expanded={expanded}
      className="shadow-sm mb-4"
      style={{ background: "#ffffff" }}
    >
      <Container fluid>
        {/* Brand */}
        <Navbar.Brand as={Link} to="/" className="fw-bold text-primary">
          Mah'hery
        </Navbar.Brand>

        <Navbar.Toggle
          aria-controls="basic-navbar-nav"
          onClick={() => setExpanded(!expanded)}
        />

        <Navbar.Collapse id="basic-navbar-nav">
          {/* Left Links */}
          <Nav className="me-auto">
            <Nav.Link
              as={Link}
              to="/"
              onClick={() => setExpanded(false)}
              style={linkStyle(isActive("/"))}
            >
              <FiHome style={iconStyle(isActive("/"))} size={18} /> Dashboard
            </Nav.Link>

            <Nav.Link
              as={Link}
              to="/projects"
              onClick={() => setExpanded(false)}
              style={linkStyle(isActive("/projects"))}
            >
              <FiFolder style={iconStyle(isActive("/projects"))} size={18} /> Projets
            </Nav.Link>

            <Nav.Link
              as={Link}
              to="/users"
              onClick={() => setExpanded(false)}
              style={linkStyle(isActive("/users"))}
            >
              <FiUsers style={iconStyle(isActive("/users"))} size={18} /> Utilisateurs
            </Nav.Link>

            <Nav.Link
              as={Link}
              to="/settings"
              onClick={() => setExpanded(false)}
              style={linkStyle(isActive("/settings"))}
            >
              <FiSettings style={iconStyle(isActive("/settings"))} size={18} /> Paramètres
            </Nav.Link>
          </Nav>

          {/* Right User Dropdown */}
          <Nav className="ms-auto align-items-center">
            <NavDropdown
              title={
                <span className="d-flex align-items-center gap-2 fw-medium">
                  <FiUser size={18} className="text-secondary" />
                  Mahery • Admin
                </span>
              }
              id="user-dropdown"
              align="end"
              menuVariant="light"
            >
              <NavDropdown.Item href="#">Profil</NavDropdown.Item>
              <NavDropdown.Divider />
              <NavDropdown.Item href="#">Déconnexion</NavDropdown.Item>
            </NavDropdown>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
