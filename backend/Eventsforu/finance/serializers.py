from decimal import Decimal
from django.db.models import Sum
from rest_framework import serializers
from .models import EventBudget, Expense


class EventBudgetSerializer(serializers.ModelSerializer):

    total_expenses = serializers.SerializerMethodField()
    remaining_budget = serializers.SerializerMethodField()
    expense_count = serializers.SerializerMethodField()

    class Meta:
        model = EventBudget
        fields = [
            'id',
            'event',
            'planned_amount',
            'currency',
            'total_expenses',
            'remaining_budget',
            'expense_count',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'total_expenses',
            'remaining_budget',
            'expense_count',
            'created_at',
            'updated_at',
        ]

    def get_total_expenses(self, obj):
        total = obj.expenses.aggregate(
            total=Sum('amount')
        )['total']

        return total if total is not None else Decimal('0.00')

    def get_remaining_budget(self, obj):
        total = self.get_total_expenses(obj)

        return obj.planned_amount - total

    def get_expense_count(self, obj):
        return obj.expenses.count()



class ExpenseSerializer(serializers.ModelSerializer):

    class Meta:
        model = Expense
        fields = [
            'id',
            'budget',
            'title',
            'description',
            'category',
            'amount',
            'expense_date',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'created_at',
            'updated_at',
        ]