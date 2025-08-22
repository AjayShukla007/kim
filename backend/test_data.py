#!/usr/bin/env python
import os
import sys
import django

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'project_management.settings')
django.setup()

from organizations.models import Organization
from projects.models import Project
from tasks.models import Task, TaskComment
from datetime import datetime, timedelta

def create_sample_data():
    print("Creating sample data...")
    
    # Create organizations
    org1, created = Organization.objects.get_or_create(
        slug='acme-corp',
        defaults={
            'name': 'ACME Corporation',
            'contact_email': 'admin@acme.com'
        }
    )
    print(f"Organization 1: {org1.name} ({'created' if created else 'exists'})")
    
    org2, created = Organization.objects.get_or_create(
        slug='tech-startup',
        defaults={
            'name': 'Tech Startup Inc',
            'contact_email': 'hello@techstartup.com'
        }
    )
    print(f"Organization 2: {org2.name} ({'created' if created else 'exists'})")
    
    # Create projects for org1
    project1, created = Project.objects.get_or_create(
        organization=org1,
        name='Website Redesign',
        defaults={
            'description': 'Complete redesign of company website',
            'status': 'ACTIVE',
            'due_date': datetime.now().date() + timedelta(days=30),
            'created_by_email': 'manager@acme.com'
        }
    )
    print(f"Project 1: {project1.name} ({'created' if created else 'exists'})")
    
    project2, created = Project.objects.get_or_create(
        organization=org1,
        name='Mobile App Development',
        defaults={
            'description': 'Develop mobile app for iOS and Android',
            'status': 'ACTIVE',
            'due_date': datetime.now().date() + timedelta(days=60),
            'created_by_email': 'manager@acme.com'
        }
    )
    print(f"Project 2: {project2.name} ({'created' if created else 'exists'})")
    
    # Create projects for org2
    project3, created = Project.objects.get_or_create(
        organization=org2,
        name='MVP Development',
        defaults={
            'description': 'Build minimum viable product',
            'status': 'ACTIVE',
            'due_date': datetime.now().date() + timedelta(days=45),
            'created_by_email': 'founder@techstartup.com'
        }
    )
    print(f"Project 3: {project3.name} ({'created' if created else 'exists'})")
    
    # Create tasks for project1
    task1, created = Task.objects.get_or_create(
        project=project1,
        title='Design Homepage',
        defaults={
            'description': 'Create wireframes and mockups for homepage',
            'status': 'IN_PROGRESS',
            'assignee_email': 'designer@acme.com',
            'created_by_email': 'manager@acme.com',
            'due_date': datetime.now() + timedelta(days=7)
        }
    )
    print(f"Task 1: {task1.title} ({'created' if created else 'exists'})")
    
    task2, created = Task.objects.get_or_create(
        project=project1,
        title='Implement Frontend',
        defaults={
            'description': 'Code the frontend using React',
            'status': 'TODO',
            'assignee_email': 'developer@acme.com',
            'created_by_email': 'manager@acme.com',
            'due_date': datetime.now() + timedelta(days=14)
        }
    )
    print(f"Task 2: {task2.title} ({'created' if created else 'exists'})")
    
    # Create task comments
    comment1, created = TaskComment.objects.get_or_create(
        task=task1,
        content='Initial wireframes are ready for review',
        author_email='designer@acme.com'
    )
    print(f"Comment 1: {'created' if created else 'exists'}")
    
    print("\nSample data creation completed!")
    print(f"Organizations: {Organization.objects.count()}")
    print(f"Projects: {Project.objects.count()}")
    print(f"Tasks: {Task.objects.count()}")
    print(f"Comments: {TaskComment.objects.count()}")

if __name__ == '__main__':
    create_sample_data()