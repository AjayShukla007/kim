import graphene
from graphene_django import DjangoObjectType
from django.core.exceptions import ValidationError
from django.utils import timezone
from .models import Task, TaskComment
from projects.models import Project


class TaskCommentType(DjangoObjectType):
    """GraphQL type for TaskComment model."""
    
    class Meta:
        model = TaskComment
        fields = '__all__'


class TaskType(DjangoObjectType):
    """GraphQL type for Task model."""
    
    is_overdue = graphene.Boolean()
    comment_count = graphene.Int()
    comments = graphene.List(TaskCommentType)
    
    class Meta:
        model = Task
        fields = '__all__'
    
    def resolve_is_overdue(self, info):
        return self.is_overdue
    
    def resolve_comment_count(self, info):
        return self.comment_count
    
    def resolve_comments(self, info):
        return self.comments.all()


class TaskQuery(graphene.ObjectType):
    """GraphQL queries for Task and TaskComment."""
    
    task = graphene.Field(TaskType, id=graphene.ID())
    tasks = graphene.List(TaskType, project_id=graphene.ID())
    tasks_by_status = graphene.List(TaskType, status=graphene.String(), project_id=graphene.ID())
    tasks_by_assignee = graphene.List(TaskType, assignee_email=graphene.String(), project_id=graphene.ID())
    overdue_tasks = graphene.List(TaskType, project_id=graphene.ID())
    task_comment = graphene.Field(TaskCommentType, id=graphene.ID())
    task_comments = graphene.List(TaskCommentType, task_id=graphene.ID())
    
    def resolve_task(self, info, id):
        try:
            return Task.objects.select_related('project', 'project__organization').get(pk=id)
        except Task.DoesNotExist:
            return None
    
    def resolve_tasks(self, info, project_id=None):
        queryset = Task.objects.select_related('project', 'project__organization')
        if project_id:
            queryset = queryset.filter(project_id=project_id)
        return queryset
    
    def resolve_tasks_by_status(self, info, status, project_id=None):
        queryset = Task.objects.select_related('project', 'project__organization').filter(status=status)
        if project_id:
            queryset = queryset.filter(project_id=project_id)
        return queryset
    
    def resolve_tasks_by_assignee(self, info, assignee_email, project_id=None):
        queryset = Task.objects.select_related('project', 'project__organization').filter(assignee_email=assignee_email)
        if project_id:
            queryset = queryset.filter(project_id=project_id)
        return queryset
    
    def resolve_overdue_tasks(self, info, project_id=None):
        now = timezone.now()
        queryset = Task.objects.select_related('project', 'project__organization').filter(
            due_date__lt=now
        ).exclude(status='DONE')
        if project_id:
            queryset = queryset.filter(project_id=project_id)
        return queryset
    
    def resolve_task_comment(self, info, id):
        try:
            return TaskComment.objects.select_related('task', 'task__project').get(pk=id)
        except TaskComment.DoesNotExist:
            return None
    
    def resolve_task_comments(self, info, task_id):
        return TaskComment.objects.select_related('task').filter(task_id=task_id)


class CreateTask(graphene.Mutation):
    """Mutation to create a new task."""
    
    class Arguments:
        project_id = graphene.ID(required=True)
        title = graphene.String(required=True)
        description = graphene.String()
        status = graphene.String()
        priority = graphene.String()
        assignee_email = graphene.String()
        due_date = graphene.DateTime()
        created_by_email = graphene.String(required=True)
        estimated_hours = graphene.Decimal()
    
    task = graphene.Field(TaskType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)
    
    def mutate(self, info, project_id, title, created_by_email, **kwargs):
        try:
            project = Project.objects.get(pk=project_id)
            
            task = Task(
                project=project,
                title=title,
                created_by_email=created_by_email,
                **kwargs
            )
            
            task.full_clean()
            task.save()
            
            return CreateTask(
                task=task,
                success=True,
                errors=[]
            )
        except Project.DoesNotExist:
            return CreateTask(
                task=None,
                success=False,
                errors=["Project not found"]
            )
        except ValidationError as e:
            return CreateTask(
                task=None,
                success=False,
                errors=[str(error) for error in e.messages]
            )
        except Exception as e:
            return CreateTask(
                task=None,
                success=False,
                errors=[str(e)]
            )


class UpdateTask(graphene.Mutation):
    """Mutation to update an existing task."""
    
    class Arguments:
        id = graphene.ID(required=True)
        title = graphene.String()
        description = graphene.String()
        status = graphene.String()
        priority = graphene.String()
        assignee_email = graphene.String()
        due_date = graphene.DateTime()
        estimated_hours = graphene.Decimal()
    
    task = graphene.Field(TaskType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)
    
    def mutate(self, info, id, **kwargs):
        try:
            task = Task.objects.select_related('project').get(pk=id)
            
            for field, value in kwargs.items():
                if value is not None:
                    setattr(task, field, value)
            
            task.full_clean()
            task.save()
            
            return UpdateTask(
                task=task,
                success=True,
                errors=[]
            )
        except Task.DoesNotExist:
            return UpdateTask(
                task=None,
                success=False,
                errors=["Task not found"]
            )
        except ValidationError as e:
            return UpdateTask(
                task=None,
                success=False,
                errors=[str(error) for error in e.messages]
            )
        except Exception as e:
            return UpdateTask(
                task=None,
                success=False,
                errors=[str(e)]
            )


class DeleteTask(graphene.Mutation):
    """Mutation to delete a task."""
    
    class Arguments:
        id = graphene.ID(required=True)
    
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)
    
    def mutate(self, info, id):
        try:
            task = Task.objects.get(pk=id)
            task.delete()
            
            return DeleteTask(
                success=True,
                errors=[]
            )
        except Task.DoesNotExist:
            return DeleteTask(
                success=False,
                errors=["Task not found"]
            )
        except Exception as e:
            return DeleteTask(
                success=False,
                errors=[str(e)]
            )


class CreateTaskComment(graphene.Mutation):
    """Mutation to create a new task comment."""
    
    class Arguments:
        task_id = graphene.ID(required=True)
        content = graphene.String(required=True)
        author_email = graphene.String(required=True)
    
    comment = graphene.Field(TaskCommentType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)
    
    def mutate(self, info, task_id, content, author_email):
        try:
            task = Task.objects.get(pk=task_id)
            
            comment = TaskComment(
                task=task,
                content=content,
                author_email=author_email
            )
            
            comment.full_clean()
            comment.save()
            
            return CreateTaskComment(
                comment=comment,
                success=True,
                errors=[]
            )
        except Task.DoesNotExist:
            return CreateTaskComment(
                comment=None,
                success=False,
                errors=["Task not found"]
            )
        except ValidationError as e:
            return CreateTaskComment(
                comment=None,
                success=False,
                errors=[str(error) for error in e.messages]
            )
        except Exception as e:
            return CreateTaskComment(
                comment=None,
                success=False,
                errors=[str(e)]
            )


class UpdateTaskComment(graphene.Mutation):
    """Mutation to update an existing task comment."""
    
    class Arguments:
        id = graphene.ID(required=True)
        content = graphene.String(required=True)
    
    comment = graphene.Field(TaskCommentType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)
    
    def mutate(self, info, id, content):
        try:
            comment = TaskComment.objects.get(pk=id)
            comment.content = content
            
            comment.full_clean()
            comment.save()
            
            return UpdateTaskComment(
                comment=comment,
                success=True,
                errors=[]
            )
        except TaskComment.DoesNotExist:
            return UpdateTaskComment(
                comment=None,
                success=False,
                errors=["Comment not found"]
            )
        except ValidationError as e:
            return UpdateTaskComment(
                comment=None,
                success=False,
                errors=[str(error) for error in e.messages]
            )
        except Exception as e:
            return UpdateTaskComment(
                comment=None,
                success=False,
                errors=[str(e)]
            )


class DeleteTaskComment(graphene.Mutation):
    """Mutation to delete a task comment."""
    
    class Arguments:
        id = graphene.ID(required=True)
    
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)
    
    def mutate(self, info, id):
        try:
            comment = TaskComment.objects.get(pk=id)
            comment.delete()
            
            return DeleteTaskComment(
                success=True,
                errors=[]
            )
        except TaskComment.DoesNotExist:
            return DeleteTaskComment(
                success=False,
                errors=["Comment not found"]
            )
        except Exception as e:
            return DeleteTaskComment(
                success=False,
                errors=[str(e)]
            )


class TaskMutation(graphene.ObjectType):
    """GraphQL mutations for Task and TaskComment."""
    
    create_task = CreateTask.Field()
    update_task = UpdateTask.Field()
    delete_task = DeleteTask.Field()
    create_task_comment = CreateTaskComment.Field()
    update_task_comment = UpdateTaskComment.Field()
    delete_task_comment = DeleteTaskComment.Field()