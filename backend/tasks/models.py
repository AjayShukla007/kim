from django.db import models
from django.core.validators import EmailValidator
from projects.models import Project


class Task(models.Model):
    """
    Task model representing a task within a project.
    Each task belongs to exactly one project.
    """
    
    STATUS_CHOICES = [
        ('TODO', 'To Do'),
        ('IN_PROGRESS', 'In Progress'),
        ('DONE', 'Done'),
        ('BLOCKED', 'Blocked'),
    ]
    
    PRIORITY_CHOICES = [
        ('LOW', 'Low'),
        ('MEDIUM', 'Medium'),
        ('HIGH', 'High'),
        ('URGENT', 'Urgent'),
    ]
    
    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name='tasks',
        help_text="Project this task belongs to"
    )
    title = models.CharField(
        max_length=200,
        help_text="Task title"
    )
    description = models.TextField(
        blank=True,
        help_text="Detailed task description"
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='TODO',
        help_text="Current task status"
    )
    priority = models.CharField(
        max_length=20,
        choices=PRIORITY_CHOICES,
        default='MEDIUM',
        help_text="Task priority level"
    )
    assignee_email = models.EmailField(
        blank=True,
        validators=[EmailValidator()],
        help_text="Email of the person assigned to this task"
    )
    due_date = models.DateTimeField(
        null=True,
        blank=True,
        help_text="Task due date and time"
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        help_text="Timestamp when task was created"
    )
    updated_at = models.DateTimeField(
        auto_now=True,
        help_text="Timestamp when task was last updated"
    )
    created_by_email = models.EmailField(
        validators=[EmailValidator()],
        help_text="Email of the user who created this task"
    )
    estimated_hours = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        null=True,
        blank=True,
        help_text="Estimated hours to complete this task"
    )

    class Meta:
        db_table = 'tasks'
        ordering = ['-created_at']
        verbose_name = 'Task'
        verbose_name_plural = 'Tasks'

    def __str__(self):
        return f"{self.project.name} - {self.title}"

    @property
    def is_overdue(self):
        """Check if the task is overdue."""
        if not self.due_date:
            return False
        from django.utils import timezone
        return timezone.now() > self.due_date and self.status != 'DONE'

    @property
    def comment_count(self):
        """Return the number of comments on this task."""
        return self.comments.count()


class TaskComment(models.Model):
    """
    TaskComment model for comments on tasks.
    Each comment belongs to exactly one task.
    """
    
    task = models.ForeignKey(
        Task,
        on_delete=models.CASCADE,
        related_name='comments',
        help_text="Task this comment belongs to"
    )
    content = models.TextField(
        help_text="Comment content"
    )
    author_email = models.EmailField(
        validators=[EmailValidator()],
        help_text="Email of the comment author"
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        help_text="Timestamp when comment was created"
    )
    updated_at = models.DateTimeField(
        auto_now=True,
        help_text="Timestamp when comment was last updated"
    )
    is_edited = models.BooleanField(
        default=False,
        help_text="Whether this comment has been edited"
    )

    class Meta:
        db_table = 'task_comments'
        ordering = ['created_at']
        verbose_name = 'Task Comment'
        verbose_name_plural = 'Task Comments'

    def __str__(self):
        return f"Comment on {self.task.title} by {self.author_email}"

    def save(self, *args, **kwargs):
        # Mark as edited if this is an update (not creation)
        if self.pk and self._state.adding is False:
            self.is_edited = True
        super().save(*args, **kwargs)
