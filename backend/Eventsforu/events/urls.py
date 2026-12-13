
from django.urls import path
from .views import EventListCreateView, EventDetailView, TaskDetailView, TaskListCreateView, EventMemberDetailView, EventMemberListCreateView, PublicEventListView, PublicEventDetailView

urlpatterns = [
    path('', EventListCreateView.as_view(), name='event-list-create'),
    path('<int:pk>/', EventDetailView.as_view(), name='event-detail'),

    path('<int:event_id>/tasks/', TaskListCreateView.as_view(), name='event-task-list-create'),
    path('tasks/<int:pk>/', TaskDetailView.as_view(), name='task-detail'),

    path('<int:event_id>/team/', EventMemberListCreateView.as_view(), name='event-team-list-create'),
    path('team/<int:pk>/', EventMemberDetailView.as_view(), name='event-team-detail'),

    path('public/', PublicEventListView.as_view(), name='public-events'),
    path('public/<int:id>/', PublicEventDetailView.as_view(), name='public-event-detail'),
]
