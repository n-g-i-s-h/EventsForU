
from django.urls import path
from .views import EventListCreateView, EventDetailView, TaskDetailView, TaskListCreateView

urlpatterns = [
    path('', EventListCreateView.as_view(), name='event-list-create'),
    path('<int:pk>/', EventDetailView.as_view(), name='event-detail'),

    path('<int:event_id>/tasks/', TaskListCreateView.as_view(), name='event-task-list-create'),
    path('tasks/<int:pk>/', TaskDetailView.as_view(), name='task-detail'),
]
