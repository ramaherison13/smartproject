from flask import Blueprint, jsonify, request
from app import db
from app.models import Project, Task, User
from datetime import datetime
from app.services.analytics_service import detect_overdue_projects
from app.services.project_service import recommend_replan

bp = Blueprint('api', __name__)

# --------------------
# HELPER: parse date
# --------------------
def _parse_date(s):
    if not s:
        return None
    try:
        if isinstance(s, str):
            return datetime.fromisoformat(s).date()
        return s
    except Exception:
        return None

# --------------------
# Projects
# --------------------
@bp.route('/projects', methods=['GET'])
def get_projects():
    projects = Project.query.order_by(Project.created_at.desc()).all()

    # Sync status automatique
    for p in projects:
        p.sync_status()
    db.session.commit()

    return jsonify([p.to_dict(include_tasks=True) for p in projects]), 200

@bp.route('/projects/recent', methods=['GET'])
def get_projects_recent():
    projects = Project.query.order_by(Project.created_at.desc()).limit(10).all()
    for p in projects:
        p.sync_status()
    db.session.commit()
    return jsonify([p.to_dict(include_tasks=True) for p in projects]), 200

@bp.route('/projects/<int:project_id>', methods=['GET'])
def get_project(project_id):
    p = Project.query.get_or_404(project_id)
    p.sync_status()
    db.session.commit()
    return jsonify(p.to_dict(include_tasks=True)), 200

@bp.route('/projects', methods=['POST'])
def create_project():
    data = request.get_json() or {}
    name = data.get('name')
    if not name:
        return jsonify({'error': 'name is required'}), 400

    p = Project(
        name=name,
        description=data.get('description'),
        start_date=_parse_date(data.get('start_date')),
        end_date=_parse_date(data.get('end_date')),
        status=data.get('status', 'ongoing')
    )
    db.session.add(p)
    db.session.commit()
    return jsonify(p.to_dict()), 201

@bp.route('/projects/<int:project_id>', methods=['PUT'])
def update_project(project_id):
    p = Project.query.get_or_404(project_id)
    data = request.get_json() or {}

    p.name = data.get('name', p.name)
    p.description = data.get('description', p.description)
    if 'start_date' in data:
        p.start_date = _parse_date(data.get('start_date'))
    if 'end_date' in data:
        p.end_date = _parse_date(data.get('end_date'))
    p.status = data.get('status', p.status)

    p.sync_status()  # mise à jour statut après modification
    db.session.commit()
    return jsonify(p.to_dict()), 200

@bp.route('/projects/<int:project_id>', methods=['DELETE'])
def delete_project(project_id):
    p = Project.query.get_or_404(project_id)
    db.session.delete(p)
    db.session.commit()
    return jsonify({'result': True}), 200

# Stats globales pour Dashboard
@bp.route('/dashboard/stats', methods=['GET'])
def dashboard_stats():
    projects = Project.query.all()
    for p in projects:
        p.sync_status()
    db.session.commit()

    total_projects = len(projects)
    completed_projects = len([p for p in projects if p.status == 'completed'])
    overdue_projects = len([p for p in projects if p.status == 'overdue'])
    avg_progress = round(sum([p.progress() for p in projects])/total_projects, 2) if total_projects else 0

    # Nombre total de tâches en retard
    overdue_tasks = Task.query.filter(
        Task.due_date < datetime.utcnow().date(),
        Task.status != 'done'
    ).count()

    return jsonify({
        'total_projects': total_projects,
        'completed_projects': completed_projects,
        'overdue_projects': overdue_projects,
        'avg_progress': avg_progress,
        'overdue_tasks': overdue_tasks
    }), 200

# --------------------
# Tasks
# --------------------
@bp.route('/tasks', methods=['POST'])
def create_task():
    data = request.get_json() or {}
    if 'title' not in data or 'project_id' not in data:
        return jsonify({'error': 'title and project_id required'}), 400

    t = Task(
        title=data['title'],
        description=data.get('description'),
        status=data.get('status', 'todo'),
        priority=data.get('priority', 'medium'),
        due_date=_parse_date(data.get('due_date')),
        project_id=data['project_id'],
        assignee_id=data.get('assignee_id')
    )
    db.session.add(t)
    db.session.commit()
    return jsonify(t.to_dict()), 201

@bp.route('/tasks/<int:task_id>', methods=['PUT'])
def update_task(task_id):
    t = Task.query.get_or_404(task_id)
    data = request.get_json() or {}

    t.title = data.get('title', t.title)
    t.description = data.get('description', t.description)
    t.status = data.get('status', t.status)
    t.priority = data.get('priority', t.priority)
    if 'due_date' in data:
        t.due_date = _parse_date(data.get('due_date'))
    if 'assignee_id' in data:
        t.assignee_id = data.get('assignee_id')

    db.session.commit()
    return jsonify(t.to_dict()), 200

@bp.route('/tasks/<int:task_id>', methods=['DELETE'])
def delete_task(task_id):
    t = Task.query.get_or_404(task_id)
    db.session.delete(t)
    db.session.commit()
    return jsonify({'result': True}), 200

# --------------------
# Users
# --------------------
@bp.route('/users', methods=['GET'])
def list_users():
    users = User.query.order_by(User.username).all()
    return jsonify([u.to_dict() for u in users]), 200

@bp.route('/users/<int:user_id>', methods=['GET'])
def get_user(user_id):
    u = User.query.get_or_404(user_id)
    return jsonify(u.to_dict()), 200

@bp.route('/users', methods=['POST'])
def create_user():
    data = request.get_json() or {}
    if 'username' not in data or 'email' not in data:
        return jsonify({'error': 'username and email required'}), 400

    u = User(
        username=data['username'],
        email=data['email'],
        role=data.get('role', 'member')
    )
    db.session.add(u)
    db.session.commit()
    return jsonify(u.to_dict()), 201

@bp.route('/users/<int:user_id>', methods=['PUT'])
def update_user(user_id):
    u = User.query.get_or_404(user_id)
    data = request.get_json() or {}

    u.username = data.get('username', u.username)
    u.email = data.get('email', u.email)
    u.role = data.get('role', u.role)

    db.session.commit()
    return jsonify(u.to_dict()), 200

@bp.route('/users/<int:user_id>', methods=['DELETE'])
def delete_user(user_id):
    u = User.query.get_or_404(user_id)
    db.session.delete(u)
    db.session.commit()
    return jsonify({'result': True}), 200

# --------------------
# Alerts & Intelligence
# --------------------
@bp.route('/alerts', methods=['GET'])
def alerts():
    alerts = detect_overdue_projects()
    return jsonify({'alerts': alerts}), 200

@bp.route('/projects/<int:project_id>/recommend', methods=['GET'])
def project_recommend(project_id):
    rec = recommend_replan(project_id)
    if rec is None:
        return jsonify({'error': 'project not found'}), 404
    return jsonify(rec), 200

@bp.route('/projects/<int:project_id>/recommend_replan', methods=['GET'])
def project_recommend_replan(project_id):
    rec = recommend_replan(project_id)
    if rec is None:
        return jsonify({'error': 'project not found'}), 404
    # Toujours renvoyer sous forme de liste
    return jsonify({'replans': rec if isinstance(rec, list) else [rec]}), 200
