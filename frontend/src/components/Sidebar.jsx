// src/components/Sidebar.jsx
import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Nav, Offcanvas, Button } from "react-bootstrap";
import {
  FiHome,
  FiFolder,
  FiUsers,
  FiSettings,
  FiMenu
} from "react-icons/fi";

export default function Sidebar() {
  const location = useLocation();

  const [showMobile, setShowMobile] = useState(false);
  const [collapsed, setCollapsed] = useState(true);

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(path);

  const menuItems = [
    { icon: <FiHome size={20} />, label: "Dashboard", path: "/" },
    { icon: <FiFolder size={20} />, label: "Projets", path: "/projects" },
    { icon: <FiUsers size={20} />, label: "Utilisateurs", path: "/users" },
    { icon: <FiSettings size={20} />, label: "Paramètres", path: "/settings" }
  ];

  /* ================= LOGO ================= */
  const Logo = (
    <div className="d-flex align-items-center gap-2">
      <div
        className="d-flex justify-content-center align-items-center rounded"
        style={{
          width: 36,
          height: 36,
          background: "#0d6efd",
          color: "#fff"
        }}
      >
        SP
      </div>

      {!collapsed && (
        <span style={{ fontSize: "1.1rem", fontWeight: 600 }}>
          SmartProject
        </span>
      )}
    </div>
  );

  /* ================= RENDER ================= */
  return (
    <>
      {/* ===== Bouton mobile ===== */}
      <div className="d-lg-none p-2">
        <Button variant="outline-primary" onClick={() => setShowMobile(true)}>
          <FiMenu className="me-1" /> Menu
        </Button>
      </div>

      {/* ===== Sidebar Mobile ===== */}
      <Offcanvas
        show={showMobile}
        onHide={() => setShowMobile(false)}
        placement="start"
      >
        <Offcanvas.Header closeButton>
          <Offcanvas.Title>SmartProject</Offcanvas.Title>
        </Offcanvas.Header>

        <Offcanvas.Body>
          <Nav className="flex-column">
            {menuItems.map(item => (
              <Nav.Link
                key={item.path}
                as={Link}
                to={item.path}
                active={isActive(item.path)}
                onClick={() => setShowMobile(false)}
                className="d-flex align-items-center gap-2 py-2"
              >
                {item.icon}
                {item.label}
              </Nav.Link>
            ))}
          </Nav>
        </Offcanvas.Body>
      </Offcanvas>

      {/* ===== Sidebar Desktop (hover intelligent) ===== */}
      <div
        className="d-none d-lg-flex flex-column border-end shadow-sm"
        style={{
          width: collapsed ? 70 : 240,
          transition: "width 0.25s ease",
          minHeight: "100vh",
          background: "#fff"
        }}
        onMouseEnter={() => setCollapsed(false)}
        onMouseLeave={() => setCollapsed(true)}
      >
        {/* Header */}
        <div className="p-3 border-bottom">{Logo}</div>

        {/* Menu */}
        <Nav className="flex-column mt-2">
          {menuItems.map(item => {
            const active = isActive(item.path);

            return (
              <Nav.Link
                key={item.path}
                as={Link}
                to={item.path}
                className="d-flex align-items-center gap-3 px-3 py-2"
                style={{
                  color: active ? "#0d6efd" : "#495057",
                  background: active ? "rgba(13,110,253,0.1)" : "transparent",
                  fontWeight: active ? 600 : 500,
                  transition: "all 0.2s"
                }}
              >
                <span style={{ minWidth: 24 }}>{item.icon}</span>
                {!collapsed && <span>{item.label}</span>}
              </Nav.Link>
            );
          })}
        </Nav>
      </div>
    </>
  );
}
