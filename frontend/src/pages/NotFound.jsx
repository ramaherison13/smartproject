import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="page-container" style={{ textAlign: 'center', marginTop: 80 }}>
      <h1>404</h1>
      <p>Page introuvable.</p>
      <Link to="/" className="btn">Retour au Dashboard</Link>
    </div>
  );
}
