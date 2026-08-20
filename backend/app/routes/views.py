from flask import Blueprint, send_from_directory
import os

bp = Blueprint('views', __name__, static_folder=None)

# LOCALISATION DU BUILD REACT
FRONTEND_DIST = os.path.abspath(
    os.path.join(os.path.dirname(__file__), '../../..', 'frontend', 'dist')
)

print(">>> Serving React from:", FRONTEND_DIST)


# 🔹 Sert les CSS, JS, images générés par Vite
@bp.route('/assets/<path:filename>')
def assets(filename):
    assets_path = os.path.join(FRONTEND_DIST, 'assets')
    return send_from_directory(assets_path, filename)


# 🔹 Sert React (SPA + toutes les routes)
@bp.route('/', defaults={'path': ''})
@bp.route('/<path:path>')
def serve_react(path):

    if not os.path.exists(FRONTEND_DIST):
        return f"❌ Build React introuvable : {FRONTEND_DIST}", 500

    requested = os.path.join(FRONTEND_DIST, path)

    # Si le fichier existe réellement → on le sert
    if path and os.path.isfile(requested):
        return send_from_directory(FRONTEND_DIST, path)

    # Sinon → React Router
    return send_from_directory(FRONTEND_DIST, 'index.html')
