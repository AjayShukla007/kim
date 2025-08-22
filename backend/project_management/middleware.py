from django.http import JsonResponse
from django.utils.deprecation import MiddlewareMixin
from django.conf import settings
from organizations.models import Organization
import logging

logger = logging.getLogger(__name__)


class OrganizationMiddleware(MiddlewareMixin):
    """
    Middleware to handle organization-based multi-tenancy.
    Extracts organization context from request headers and makes it available
    throughout the request lifecycle.
    """
    
    def process_request(self, request):
        """
        Process incoming request to extract organization context.
        """
        # Skip organization check for admin and static files
        if request.path.startswith('/admin/') or request.path.startswith('/static/'):
            return None
        
        # Get organization slug from header
        org_header = getattr(settings, 'ORGANIZATION_CONTEXT_HEADER', 'X-Organization-Slug')
        org_slug = request.META.get(f'HTTP_{org_header.upper().replace("-", "_")}')
        
        # Set default organization context
        request.organization = None
        request.organization_id = None
        
        if org_slug:
            try:
                organization = Organization.objects.get(slug=org_slug, is_active=True)
                request.organization = organization
                request.organization_id = organization.id
                logger.debug(f"Organization context set: {organization.name} ({organization.slug})")
            except Organization.DoesNotExist:
                logger.warning(f"Invalid organization slug provided: {org_slug}")
                # For GraphQL API, return error response
                if request.path.startswith('/api/graphql'):
                    return JsonResponse({
                        'errors': [{
                            'message': f'Invalid organization: {org_slug}',
                            'code': 'INVALID_ORGANIZATION'
                        }]
                    }, status=400)
        
        return None
    
    def process_response(self, request, response):
        """
        Process response to add organization context headers.
        """
        if hasattr(request, 'organization') and request.organization:
            response['X-Organization-Context'] = request.organization.slug
        
        return response


class GraphQLOrganizationMiddleware:
    """
    GraphQL-specific middleware for organization context.
    This middleware works with the GraphQL execution context.
    """
    
    def resolve(self, next, root, info, **args):
        """
        Add organization context to GraphQL info object.
        """
        request = info.context
        
        # Add organization context to info for use in resolvers
        if hasattr(request, 'organization'):
            info.context.organization = request.organization
            info.context.organization_id = request.organization_id
        
        return next(root, info, **args)


def get_organization_from_context(info):
    """
    Helper function to get organization from GraphQL context.
    """
    if hasattr(info.context, 'organization'):
        return info.context.organization
    return None


def get_organization_id_from_context(info):
    """
    Helper function to get organization ID from GraphQL context.
    """
    if hasattr(info.context, 'organization_id'):
        return info.context.organization_id
    return None


def require_organization(func):
    """
    Decorator to require organization context in GraphQL resolvers.
    """
    def wrapper(self, info, *args, **kwargs):
        organization = get_organization_from_context(info)
        if not organization:
            raise Exception("Organization context is required for this operation")
        return func(self, info, *args, **kwargs)
    return wrapper