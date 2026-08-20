import React, { useContext } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { Container, Row, Col } from "react-bootstrap";
import { ThemeContext } from "./ThemeContext";

export default function Layout({ children }) {
  const { theme } = useContext(ThemeContext);

  return (
    <Container fluid className="p-0">
      <Row className="g-0">
        
        {/* Sidebar */}
        <Col xs="auto">
          <Sidebar />
        </Col>

        {/* Content */}
        <Col className={theme === "light" ? "bg-light text-dark" : "bg-dark text-light"}>
          <Topbar />

          <main className="p-3">
            {children}
          </main>
        </Col>

      </Row>
    </Container>
  );
}
