from django.core.management.base import BaseCommand
from organizations.models import Organization
from projects.models import Project
from tasks.models import Task, TaskComment
from datetime import date, datetime, timedelta


class Command(BaseCommand):
    help = 'Populate the database with sample data for testing'

    def handle(self, *args, **options):
        self.stdout.write('Creating sample organizations...')
        
        # Create sample organizations
        org1, created = Organization.objects.get_or_create(
            slug='acme-corp',
            defaults={
                'name': 'Acme Corporation',
                'contact_email': 'contact@acme.com'
            }
        )
        if created:
            self.stdout.write(f'Created organization: {org1.name}')
        
        org2, created = Organization.objects.get_or_create(
            slug='tech-startup',
            defaults={
                'name': 'Tech Startup Inc',
                'contact_email': 'hello@techstartup.com'
            }
        )
        if created:
            self.stdout.write(f'Created organization: {org2.name}')
        
        org3, created = Organization.objects.get_or_create(
            slug='design-agency',
            defaults={
                'name': 'Creative Design Agency',
                'contact_email': 'info@designagency.com'
            }
        )
        if created:
            self.stdout.write(f'Created organization: {org3.name}')
        
        # Create sample projects for each organization
        self.stdout.write('Creating sample projects...')
        
        # Projects for Acme Corp
        project1, created = Project.objects.get_or_create(
            organization=org1,
            name='Website Redesign',
            defaults={
                'description': 'Complete redesign of the company website with modern UI/UX',
                'status': 'ACTIVE',
                'due_date': date.today() + timedelta(days=30)
            }
        )
        if created:
            self.stdout.write(f'Created project: {project1.name}')
        
        project2, created = Project.objects.get_or_create(
            organization=org1,
            name='Mobile App Development',
            defaults={
                'description': 'Native mobile app for iOS and Android platforms',
                'status': 'ACTIVE',
                'due_date': date.today() + timedelta(days=60)
            }
        )
        if created:
            self.stdout.write(f'Created project: {project2.name}')
        
        # Projects for Tech Startup
        project3, created = Project.objects.get_or_create(
            organization=org2,
            name='MVP Development',
            defaults={
                'description': 'Build minimum viable product for market validation',
                'status': 'ACTIVE',
                'due_date': date.today() + timedelta(days=45)
            }
        )
        if created:
            self.stdout.write(f'Created project: {project3.name}')
        
        project4, created = Project.objects.get_or_create(
            organization=org2,
            name='User Research',
            defaults={
                'description': 'Conduct user interviews and market research',
                'status': 'COMPLETED',
                'due_date': date.today() - timedelta(days=10)
            }
        )
        if created:
            self.stdout.write(f'Created project: {project4.name}')
        
        # Projects for Design Agency
        project5, created = Project.objects.get_or_create(
            organization=org3,
            name='Brand Identity Design',
            defaults={
                'description': 'Create comprehensive brand identity for new client',
                'status': 'ACTIVE',
                'due_date': date.today() + timedelta(days=20)
            }
        )
        if created:
            self.stdout.write(f'Created project: {project5.name}')
        
        # Create sample tasks
        self.stdout.write('Creating sample tasks...')
        
        # Tasks for Website Redesign
        task1, created = Task.objects.get_or_create(
            project=project1,
            title='Design Homepage Mockup',
            defaults={
                'description': 'Create high-fidelity mockup for the new homepage design',
                'status': 'DONE',
                'assignee_email': 'designer@acme.com',
                'due_date': datetime.now() + timedelta(days=5)
            }
        )
        if created:
            self.stdout.write(f'Created task: {task1.title}')
        
        task2, created = Task.objects.get_or_create(
            project=project1,
            title='Implement Responsive Layout',
            defaults={
                'description': 'Code the responsive layout using modern CSS techniques',
                'status': 'IN_PROGRESS',
                'assignee_email': 'developer@acme.com',
                'due_date': datetime.now() + timedelta(days=10)
            }
        )
        if created:
            self.stdout.write(f'Created task: {task2.title}')
        
        task3, created = Task.objects.get_or_create(
            project=project1,
            title='Content Migration',
            defaults={
                'description': 'Migrate existing content to the new website structure',
                'status': 'TODO',
                'assignee_email': 'content@acme.com',
                'due_date': datetime.now() + timedelta(days=15)
            }
        )
        if created:
            self.stdout.write(f'Created task: {task3.title}')
        
        # Tasks for Mobile App
        task4, created = Task.objects.get_or_create(
            project=project2,
            title='User Authentication System',
            defaults={
                'description': 'Implement secure user login and registration',
                'status': 'IN_PROGRESS',
                'assignee_email': 'mobile-dev@acme.com',
                'due_date': datetime.now() + timedelta(days=20)
            }
        )
        if created:
            self.stdout.write(f'Created task: {task4.title}')
        
        # Tasks for MVP Development
        task5, created = Task.objects.get_or_create(
            project=project3,
            title='Database Schema Design',
            defaults={
                'description': 'Design and implement the core database schema',
                'status': 'DONE',
                'assignee_email': 'backend@techstartup.com',
                'due_date': datetime.now() + timedelta(days=7)
            }
        )
        if created:
            self.stdout.write(f'Created task: {task5.title}')
        
        # Create sample comments
        self.stdout.write('Creating sample comments...')
        
        comment1, created = TaskComment.objects.get_or_create(
            task=task1,
            author_email='manager@acme.com',
            defaults={
                'content': 'Great work on the mockup! The design looks modern and clean.'
            }
        )
        if created:
            self.stdout.write(f'Created comment for task: {task1.title}')
        
        comment2, created = TaskComment.objects.get_or_create(
            task=task2,
            author_email='designer@acme.com',
            defaults={
                'content': 'Please make sure to test the layout on mobile devices as well.'
            }
        )
        if created:
            self.stdout.write(f'Created comment for task: {task2.title}')
        
        self.stdout.write(self.style.SUCCESS('Successfully populated database with sample data!'))
        self.stdout.write(f'Organizations created: {Organization.objects.count()}')
        self.stdout.write(f'Projects created: {Project.objects.count()}')
        self.stdout.write(f'Tasks created: {Task.objects.count()}')
        self.stdout.write(f'Comments created: {TaskComment.objects.count()}')