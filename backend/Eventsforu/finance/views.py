from django.shortcuts import render

# Create your views here.
from rest_framework import generics, permissions
from .models import EventBudget, Expense
from .serializers import EventBudgetSerializer, ExpenseSerializer


class EventBudgetListCreateView(generics.ListCreateAPIView):
    serializer_class = EventBudgetSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return EventBudget.objects.filter(
            event__organizer=self.request.user
        ).order_by('-created_at')

    def perform_create(self, serializer):
        event_id = self.request.data.get('event')

        from events.models import Event

        event = Event.objects.get(
            id=event_id,
            organizer=self.request.user
        )

        serializer.save(event=event)


class EventBudgetDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = EventBudgetSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return EventBudget.objects.filter(
            event__organizer=self.request.user
        )


class ExpenseListCreateView(generics.ListCreateAPIView):
    serializer_class = ExpenseSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Expense.objects.filter(
            budget__event__organizer=self.request.user
        ).order_by('-expense_date')

    def perform_create(self, serializer):
        budget_id = self.request.data.get('budget')

        budget = EventBudget.objects.get(
            id=budget_id,
            event__organizer=self.request.user
        )

        serializer.save(budget=budget)


class ExpenseDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ExpenseSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Expense.objects.filter(
            budget__event__organizer=self.request.user
        )