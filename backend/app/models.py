from datetime import datetime
from app import db

# =========================
# USER
# =========================
class User(db.Model):
    __tablename__ = 'user'

    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(64), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    role = db.Column(db.String(32), default='member')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    tasks = db.relationship(
        'Task',
        back_populates='assignee',
        lazy='dynamic'
    )

    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'role': self.role,
            'created_at': self.created_at.isoformat()
        }

# =========================
# PROJECT
# =========================
class Project(db.Model):
    __tablename__ = 'project'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(140), nullable=False)
    description = db.Column(db.Text)
    status = db.Column(db.String(32), default='ongoing')  # géré automatiquement
    start_date = db.Column(db.Date)
    end_date = db.Column(db.Date)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    tasks = db.relationship(
        'Task',
        back_populates='project',
        lazy='dynamic',
        cascade='all, delete-orphan'
    )

    # ---------
    # PROGRESS
    # ---------
    def progress(self):
        total = self.tasks.count()
        if total == 0:
            return 0
        done = self.tasks.filter_by(status='done').count()
        return int((done / total) * 100)

    # --------------------------------
    # SYNCHRONISATION STATUT AUTOMATIQUE
    # --------------------------------
    def sync_status(self):
        total = self.tasks.count()
        done = self.tasks.filter_by(status='done').count()

        # Projet sans tâche
        if total == 0:
            if self.end_date and datetime.utcnow().date() > self.end_date:
                self.status = 'overdue'
            else:
                self.status = 'ongoing'
            return

        # Tous les tâches terminées => projet terminé
        if done == total:
            self.status = 'completed'
        else:
            # Si date de fin dépassée et pas terminé => en retard
            if self.end_date and datetime.utcnow().date() > self.end_date:
                self.status = 'overdue'
            else:
                self.status = 'ongoing'

    # ---------
    # SERIALIZE
    # ---------
    def to_dict(self, include_tasks=False):
        data = {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'status': self.status,
            'start_date': self.start_date.isoformat() if self.start_date else None,
            'end_date': self.end_date.isoformat() if self.end_date else None,
            'created_at': self.created_at.isoformat(),
            'progress': self.progress()
        }
        if include_tasks:
            data['tasks'] = [
                t.to_dict() for t in self.tasks.order_by(Task.created_at)
            ]
        return data

# =========================
# TASK
# =========================
class Task(db.Model):
    __tablename__ = 'task'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(140), nullable=False)
    description = db.Column(db.Text)
    status = db.Column(db.String(32), default='todo')
    priority = db.Column(db.String(16), default='medium')
    due_date = db.Column(db.Date)

    project_id = db.Column(
        db.Integer,
        db.ForeignKey('project.id'),
        nullable=False
    )

    assignee_id = db.Column(
        db.Integer,
        db.ForeignKey('user.id'),
        nullable=True
    )

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    project = db.relationship('Project', back_populates='tasks')
    assignee = db.relationship('User', back_populates='tasks')

    # ---------
    # OVERDUE
    # ---------
    def is_overdue(self):
        if self.due_date is None:
            return False
        return (
            datetime.utcnow().date() > self.due_date
            and self.status != 'done'
        )

    # ---------
    # SERIALIZE
    # ---------
    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'status': self.status,
            'priority': self.priority,
            'due_date': self.due_date.isoformat() if self.due_date else None,
            'project_id': self.project_id,
            'assignee_id': self.assignee_id,
            'created_at': self.created_at.isoformat(),
            'is_overdue': self.is_overdue()
        }
