import graphene
from graphene_django import DjangoObjectType
from django.core.exceptions import ValidationError
from .models import Organization


class OrganizationType(DjangoObjectType):
    """GraphQL type for Organization model."""
    
    project_count = graphene.Int()
    active_project_count = graphene.Int()
    
    class Meta:
        model = Organization
        fields = '__all__'
    
    def resolve_project_count(self, info):
        return self.project_count
    
    def resolve_active_project_count(self, info):
        return self.active_project_count


class OrganizationQuery(graphene.ObjectType):
    """GraphQL queries for Organization."""
    
    organization = graphene.Field(OrganizationType, id=graphene.ID())
    organizations = graphene.List(OrganizationType)
    organization_by_slug = graphene.Field(OrganizationType, slug=graphene.String())
    
    def resolve_organization(self, info, id):
        try:
            return Organization.objects.get(pk=id)
        except Organization.DoesNotExist:
            return None
    
    def resolve_organizations(self, info):
        return Organization.objects.filter(is_active=True)
    
    def resolve_organization_by_slug(self, info, slug):
        try:
            return Organization.objects.get(slug=slug, is_active=True)
        except Organization.DoesNotExist:
            return None


class CreateOrganization(graphene.Mutation):
    """Mutation to create a new organization."""
    
    class Arguments:
        name = graphene.String(required=True)
        contact_email = graphene.String(required=True)
        slug = graphene.String()
    
    organization = graphene.Field(OrganizationType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)
    
    def mutate(self, info, name, contact_email, slug=None):
        try:
            organization = Organization(
                name=name,
                contact_email=contact_email
            )
            if slug:
                organization.slug = slug
            
            organization.full_clean()
            organization.save()
            
            return CreateOrganization(
                organization=organization,
                success=True,
                errors=[]
            )
        except ValidationError as e:
            return CreateOrganization(
                organization=None,
                success=False,
                errors=[str(error) for error in e.messages]
            )
        except Exception as e:
            return CreateOrganization(
                organization=None,
                success=False,
                errors=[str(e)]
            )


class UpdateOrganization(graphene.Mutation):
    """Mutation to update an existing organization."""
    
    class Arguments:
        id = graphene.ID(required=True)
        name = graphene.String()
        contact_email = graphene.String()
        slug = graphene.String()
        is_active = graphene.Boolean()
    
    organization = graphene.Field(OrganizationType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)
    
    def mutate(self, info, id, **kwargs):
        try:
            organization = Organization.objects.get(pk=id)
            
            for field, value in kwargs.items():
                if value is not None:
                    setattr(organization, field, value)
            
            organization.full_clean()
            organization.save()
            
            return UpdateOrganization(
                organization=organization,
                success=True,
                errors=[]
            )
        except Organization.DoesNotExist:
            return UpdateOrganization(
                organization=None,
                success=False,
                errors=["Organization not found"]
            )
        except ValidationError as e:
            return UpdateOrganization(
                organization=None,
                success=False,
                errors=[str(error) for error in e.messages]
            )
        except Exception as e:
            return UpdateOrganization(
                organization=None,
                success=False,
                errors=[str(e)]
            )


class DeleteOrganization(graphene.Mutation):
    """Mutation to delete an organization (soft delete by setting is_active=False)."""
    
    class Arguments:
        id = graphene.ID(required=True)
    
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)
    
    def mutate(self, info, id):
        try:
            organization = Organization.objects.get(pk=id)
            organization.is_active = False
            organization.save()
            
            return DeleteOrganization(
                success=True,
                errors=[]
            )
        except Organization.DoesNotExist:
            return DeleteOrganization(
                success=False,
                errors=["Organization not found"]
            )
        except Exception as e:
            return DeleteOrganization(
                success=False,
                errors=[str(e)]
            )


class OrganizationMutation(graphene.ObjectType):
    """GraphQL mutations for Organization."""
    
    create_organization = CreateOrganization.Field()
    update_organization = UpdateOrganization.Field()
    delete_organization = DeleteOrganization.Field()