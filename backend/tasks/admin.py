from django.contrib import admin
from .models import Task, TaskComment


class TaskCommentInline(admin.TabularInline):
    model = TaskComment
    extra = 0
    readonly_fields = ('created_at', 'updated_at', 'is_edited')
    fields = ('content', 'author_email', 'created_at', 'is_edited')


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ('title', 'project', 'status', 'priority', 'assignee_email', 'due_date', 'is_overdue', 'comment_count', 'created_at')
    list_filter = ('status', 'priority', 'project__organization', 'project', 'created_at', 'due_date')
    search_fields = ('title', 'description', 'project__name', 'assignee_email', 'created_by_email')
    readonly_fields = ('created_at', 'updated_at', 'is_overdue', 'comment_count')
    inlines = [TaskCommentInline]
    
    fieldsets = (
        (None, {
            'fields': ('project', 'title', 'description')
        }),
        ('Status & Priority', {
            'fields': ('status', 'priority')
        }),
        ('Assignment & Dates', {
            'fields': ('assignee_email', 'due_date', 'estimated_hours', 'created_by_email')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
        ('Statistics', {
            'fields': ('is_overdue', 'comment_count'),
            'classes': ('collapse',)
        })
    )
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('project', 'project__organization')


@admin.register(TaskComment)
class TaskCommentAdmin(admin.ModelAdmin):
    list_display = ('task', 'author_email', 'content_preview', 'created_at', 'is_edited')
    list_filter = ('task__project__organization', 'task__project', 'created_at', 'is_edited')
    search_fields = ('content', 'author_email', 'task__title')
    readonly_fields = ('created_at', 'updated_at', 'is_edited')
    
    fieldsets = (
        (None, {
            'fields': ('task', 'content', 'author_email')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at', 'is_edited'),
            'classes': ('collapse',)
        })
    )
    
    def content_preview(self, obj):
        return obj.content[:50] + '...' if len(obj.content) > 50 else obj.content
    content_preview.short_description = 'Content Preview'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('task', 'task__project', 'task__project__organization')
