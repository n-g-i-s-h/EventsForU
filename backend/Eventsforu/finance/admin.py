from django.contrib import admin
from .models import EventBudget, Expense


@admin.register(EventBudget)
class EventBudgetAdmin(admin.ModelAdmin):
    list_display = (
        'event',
        'planned_amount',
        'currency',
        'created_at',
    )

    search_fields = ('event__title',)
    ordering = ('-created_at',)


@admin.register(Expense)
class ExpenseAdmin(admin.ModelAdmin):
    list_display = (
        'title',
        'budget',
        'category',
        'amount',
        'expense_date',
    )

    list_filter = ('category', 'expense_date')
    search_fields = ('title', 'budget__event__title')
    ordering = ('-expense_date',)