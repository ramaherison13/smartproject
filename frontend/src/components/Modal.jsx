import React from "react";
import { Modal as BootstrapModal, Button } from "react-bootstrap";

export default function Modal({ open, title, children, onClose }) {
  return (
    <BootstrapModal show={open} onHide={onClose} centered>
      <BootstrapModal.Header closeButton>
        <BootstrapModal.Title>{title}</BootstrapModal.Title>
      </BootstrapModal.Header>
      <BootstrapModal.Body>{children}</BootstrapModal.Body>
      {/* Footer optionnel pour boutons */}
      <BootstrapModal.Footer>
        <Button variant="secondary" onClick={onClose}>
          Annuler
        </Button>
      </BootstrapModal.Footer>
    </BootstrapModal>
  );
}
