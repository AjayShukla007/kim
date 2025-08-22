from django.db import models
from django.core.validators import EmailValidator
from organizations.models import Organization


class Project(models.Model):
    """
    Project model representing a project within an organization.
    Each project belongs to exactly one organization (multi-tenant isolation).
    """
    
    STATUS_CHOICES = [
        ('ACTIVE', 'Active'),
        ('COMPLETED', 'Completed'),
        ('ON_HOLD', 'On Hold'),
        ('CANCELLED', 'Cancelled'),
    ]
    
    organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        related_name='projects',
        help_text="Organization this project belongs to"
    )
    name = models.CharField(
        max_length=200,
        help_text="Project name"
    )
    description = models.TextField(
        blank=True,
        help_text="Detailed project description"
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='ACTIVE',
        help_text="Current project status"
    )
    due_date = models.DateField(
        null=True,
        blank=True,
        help_text="Project due date"
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        help_text="Timestamp when project was created"
    )
    updated_at = models.DateTimeField(
        auto_now=True,
        help_text="Timestamp when project was last updated"
    )
    created_by_email = models.EmailField(
        validators=[EmailValidator()],
        help_text="Email of the user who created this project"
    )

    class Meta:
        db_table = 'projects'
        ordering = ['-created_at']
        verbose_name = 'Project'
        verbose_name_plural = 'Projects'
        unique_together = ['organization', 'name']  # Unique project names within organization

    def __str__(self):
        return f"{self.organization.name} - {self.name}"

    @property
    def task_count(self):
        """Return the total number of tasks in this project."""
        return self.tasks.count()

    @property
    def completed_tasks(self):
        """Return the number of completed tasks in this project."""
        return self.tasks.filter(status='DONE').count()

    @property
    def completion_rate(self):
        """Return the completion rate as a percentage."""
        total = self.task_count
        if total == 0:
            return 0
        return round((self.completed_tasks / total) * 100, 2)

    @property
    def is_overdue(self):
        """Check if the project is overdue."""
        if not self.due_date:
            return False
        from django.utils import timezone
        return timezone.now().date() > self.due_date and self.status != 'COMPLETED'
