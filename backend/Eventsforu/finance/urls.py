from django.urls import path, include
from .views import (EventBudgetListCreateView, EventBudgetDetailView, ExpenseListCreateView, ExpenseDetailView,
)

urlpatterns = [
    # Event budgets
    path('budgets/', EventBudgetListCreateView.as_view(), name='budget-list-create'),
    path('budgets/<int:pk>/', EventBudgetDetailView.as_view(), name='budget-detail'),

    # Expenses
    path('expenses/', ExpenseListCreateView.as_view(), name='expense-list-create'),
    path('expenses/<int:pk>/', ExpenseDetailView.as_view(), name='expense-detail'),
]