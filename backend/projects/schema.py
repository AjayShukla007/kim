import graphene
from graphene_django import DjangoObjectType
from django.core.exceptions import ValidationError
from django.utils import timezone
from .models import Project
from organizations.models import Organization
from django.db.models import Count, Q


class ProjectType(DjangoObjectType):
    """GraphQL type for Project model."""
    
    task_count = graphene.Int()
    completed_tasks = graphene.Int()
    completion_rate = graphene.Float()
    is_overdue = graphene.Boolean()
    
    class Meta:
        model = Project
        fields = '__all__'
    
    def resolve_task_count(self, info):
        return self.task_count
    
    def resolve_completed_tasks(self, info):
        return self.completed_tasks
    
    def resolve_completion_rate(self, info):
        return self.completion_rate
    
    def resolve_is_overdue(self, info):
        return self.is_overdue


class ProjectStatsType(graphene.ObjectType):
    """GraphQL type for project statistics."""
    
    total_projects = graphene.Int()
    active_projects = graphene.Int()
    completed_projects = graphene.Int()
    total_tasks = graphene.Int()
    completed_tasks = graphene.Int()


class ProjectQuery(graphene.ObjectType):
    """GraphQL queries for Project."""
    
    project = graphene.Field(ProjectType, id=graphene.ID())
    projects = graphene.List(ProjectType, organization_id=graphene.ID())
    projects_by_status = graphene.List(ProjectType, status=graphene.String(), organization_id=graphene.ID())
    overdue_projects = graphene.List(ProjectType, organization_id=graphene.ID())
    project_stats = graphene.Field(ProjectStatsType, organization_id=graphene.ID())
    
    def resolve_project(self, info, id):
        try:
            return Project.objects.select_related('organization').get(pk=id)
        except Project.DoesNotExist:
            return None
    
    def resolve_projects(self, info, organization_id=None):
        queryset = Project.objects.select_related('organization')
        if organization_id:
            queryset = queryset.filter(organization_id=organization_id)
        return queryset
    
    def resolve_project_stats(self, info, organization_id=None):
        from tasks.models import Task
        
        # Filter projects by organization if provided
        project_filter = {}
        if organization_id:
            project_filter['organization_id'] = organization_id
        
        # Get project statistics
        total_projects = Project.objects.filter(**project_filter).count()
        active_projects = Project.objects.filter(status='ACTIVE', **project_filter).count()
        completed_projects = Project.objects.filter(status='COMPLETED', **project_filter).count()
        
        # Get task statistics
        task_filter = {}
        if organization_id:
            task_filter['project__organization_id'] = organization_id
            
        total_tasks = Task.objects.filter(**task_filter).count()
        completed_tasks = Task.objects.filter(status='DONE', **task_filter).count()
        
        return ProjectStatsType(
            total_projects=total_projects,
            active_projects=active_projects,
            completed_projects=completed_projects,
            total_tasks=total_tasks,
            completed_tasks=completed_tasks
        )
    
    def resolve_projects_by_status(self, info, status, organization_id=None):
        queryset = Project.objects.select_related('organization').filter(status=status)
        if organization_id:
            queryset = queryset.filter(organization_id=organization_id)
        return queryset
    
    def resolve_overdue_projects(self, info, organization_id=None):
        now = timezone.now()
        queryset = Project.objects.select_related('organization').filter(
            due_date__lt=now
        ).exclude(status='COMPLETED')
        if organization_id:
            queryset = queryset.filter(organization_id=organization_id)
        return queryset


class CreateProject(graphene.Mutation):
    """Mutation to create a new project."""
    
    class Arguments:
        organization_id = graphene.ID(required=True)
        name = graphene.String(required=True)
        description = graphene.String()
        status = graphene.String()
        due_date = graphene.DateTime()
        created_by_email = graphene.String(required=True)
    
    project = graphene.Field(ProjectType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)
    
    def mutate(self, info, organization_id, name, created_by_email, **kwargs):
        try:
            organization = Organization.objects.get(pk=organization_id, is_active=True)
            
            project = Project(
                organization=organization,
                name=name,
                created_by_email=created_by_email,
                **kwargs
            )
            
            project.full_clean()
            project.save()
            
            return CreateProject(
                project=project,
                success=True,
                errors=[]
            )
        except Organization.DoesNotExist:
            return CreateProject(
                project=None,
                success=False,
                errors=["Organization not found or inactive"]
            )
        except ValidationError as e:
            return CreateProject(
                project=None,
                success=False,
                errors=[str(error) for error in e.messages]
            )
        except Exception as e:
            return CreateProject(
                project=None,
                success=False,
                errors=[str(e)]
            )


class UpdateProject(graphene.Mutation):
    """Mutation to update an existing project."""
    
    class Arguments:
        id = graphene.ID(required=True)
        name = graphene.String()
        description = graphene.String()
        status = graphene.String()
        due_date = graphene.DateTime()
    
    project = graphene.Field(ProjectType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)
    
    def mutate(self, info, id, **kwargs):
        try:
            project = Project.objects.select_related('organization').get(pk=id)
            
            for field, value in kwargs.items():
                if value is not None:
                    setattr(project, field, value)
            
            project.full_clean()
            project.save()
            
            return UpdateProject(
                project=project,
                success=True,
                errors=[]
            )
        except Project.DoesNotExist:
            return UpdateProject(
                project=None,
                success=False,
                errors=["Project not found"]
            )
        except ValidationError as e:
            return UpdateProject(
                project=None,
                success=False,
                errors=[str(error) for error in e.messages]
            )
        except Exception as e:
            return UpdateProject(
                project=None,
                success=False,
                errors=[str(e)]
            )


class DeleteProject(graphene.Mutation):
    """Mutation to delete a project."""
    
    class Arguments:
        id = graphene.ID(required=True)
    
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)
    
    def mutate(self, info, id):
        try:
            project = Project.objects.get(pk=id)
            project.delete()
            
            return DeleteProject(
                success=True,
                errors=[]
            )
        except Project.DoesNotExist:
            return DeleteProject(
                success=False,
                errors=["Project not found"]
            )
        except Exception as e:
            return DeleteProject(
                success=False,
                errors=[str(e)]
            )


class ProjectMutation(graphene.ObjectType):
    """GraphQL mutations for Project."""
    
    create_project = CreateProject.Field()
    update_project = UpdateProject.Field()
    delete_project = DeleteProject.Field()