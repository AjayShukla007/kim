import graphene
from organizations.schema import OrganizationQuery, OrganizationMutation
from projects.schema import ProjectQuery, ProjectMutation
from tasks.schema import TaskQuery, TaskMutation


class Query(
    OrganizationQuery,
    ProjectQuery,
    TaskQuery,
    graphene.ObjectType
):
    """Root Query combining all app queries."""
    pass


class Mutation(
    OrganizationMutation,
    ProjectMutation,
    TaskMutation,
    graphene.ObjectType
):
    """Root Mutation combining all app mutations."""
    pass


schema = graphene.Schema(query=Query, mutation=Mutation)