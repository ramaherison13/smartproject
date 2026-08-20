from datetime import datetime
from app.models import Project

def recommend_replan(project_id):
    p = Project.query.get(project_id)
    if p is None:
        return None
    prog = p.progress()
    if p.end_date:
        days_left = (p.end_date - datetime.utcnow().date()).days
    else:
        days_left = None
    suggestions = []
    if prog < 50 and days_left is not None and days_left < 7:
        suggestions.append('Revoir planification - risque de retard')
        suggestions.append('Augmenter ressources ou réduire scope')
    if p.tasks.count() == 0:
        suggestions.append('Aucune tâche: définir le plan de travail')
    return {'project_id': p.id, 'progress': prog, 'days_left': days_left, 'suggestions': suggestions}
