// AlertBanner.jsx
import React from "react";

export default function AlertBanner({ alerts }) {
  if (!alerts || alerts.length === 0) return null;

  return (
    <div className="card alert-banner">
      <h3>⚠ Alertes</h3>
      <ul>
        {alerts.map((a, i) => (
          <li key={i}>
            <strong>{a.name}</strong> — {a.reason}
            {a.count ? ` (${a.count})` : ""}
          </li>
        ))}
      </ul>
    </div>
  );
}
