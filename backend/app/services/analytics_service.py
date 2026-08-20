from datetime import datetime
from app.models import Project

def detect_overdue_projects():
    res = []
    today = datetime.utcnow().date()
    projects = Project.query.all()
    for p in projects:
        # Projets en retard par date de fin
        if p.end_date and p.end_date < today and p.status != 'done':
            res.append({
                'project_id': p.id,
                'name': p.name,
                'reason': 'end_date_passed',
                'end_date': p.end_date.isoformat()  # <-- Ajout de la date
            })

        # Projets avec trop de tâches critiques
        critical = [t for t in p.tasks if t.priority == 'high' and t.status != 'done']
        if len(critical) >= 3:
            res.append({
                'project_id': p.id,
                'name': p.name,
                'reason': 'many_high_priority_tasks',
                'count': len(critical),
                'end_date': p.end_date.isoformat() if p.end_date else None  # optionnel
            })

    return res
