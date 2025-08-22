from django.contrib import admin
from .models import Project


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ('name', 'organization', 'status', 'due_date', 'completion_rate', 'is_overdue', 'created_at')
    list_filter = ('status', 'organization', 'created_at', 'due_date')
    search_fields = ('name', 'description', 'organization__name', 'created_by_email')
    readonly_fields = ('created_at', 'updated_at', 'task_count', 'completed_tasks', 'completion_rate', 'is_overdue')
    
    fieldsets = (
        (None, {
            'fields': ('organization', 'name', 'description', 'status')
        }),
        ('Dates & Assignment', {
            'fields': ('due_date', 'created_by_email')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
        ('Statistics', {
            'fields': ('task_count', 'completed_tasks', 'completion_rate', 'is_overdue'),
            'classes': ('collapse',)
        })
    )
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('organization')
