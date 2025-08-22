#!/usr/bin/env python
import os
import django
import json
from django.test import Client
from django.contrib.auth.models import User

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'project_management.settings')
django.setup()

def test_graphql_queries():
    """Test GraphQL queries to verify API functionality"""
    client = Client()
    
    # Test organizations query
    organizations_query = {
        "query": "{ organizations { id name slug contactEmail } }"
    }
    
    print("Testing Organizations Query...")
    response = client.post('/api/graphql/', 
                          data=json.dumps(organizations_query),
                          content_type='application/json')
    
    print(f"Status Code: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"Response: {json.dumps(data, indent=2)}")
    else:
        print(f"Error: {response.content.decode()}")
    
    print("\n" + "="*50 + "\n")
    
    # Test projects query
    projects_query = {
        "query": "{ projects { id name description status organization { name } } }"
    }
    
    print("Testing Projects Query...")
    response = client.post('/api/graphql/', 
                          data=json.dumps(projects_query),
                          content_type='application/json')
    
    print(f"Status Code: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"Response: {json.dumps(data, indent=2)}")
    else:
        print(f"Error: {response.content.decode()}")
    
    print("\n" + "="*50 + "\n")
    
    # Test tasks query
    tasks_query = {
        "query": "{ tasks { id title description status priority project { name } } }"
    }
    
    print("Testing Tasks Query...")
    response = client.post('/api/graphql/', 
                          data=json.dumps(tasks_query),
                          content_type='application/json')
    
    print(f"Status Code: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"Response: {json.dumps(data, indent=2)}")
    else:
        print(f"Error: {response.content.decode()}")

if __name__ == '__main__':
    test_graphql_queries()