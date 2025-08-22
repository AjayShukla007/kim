import requests
import json

def test_organization_isolation():
    """Test multi-tenancy and organization-based data isolation"""
    url = 'http://127.0.0.1:8000/api/graphql/'
    base_headers = {'Content-Type': 'application/json'}
    
    # Test projects query with ACME organization header
    projects_query = {
        "query": "{ projects { id name description organization { name slug } } }"
    }
    
    print("Testing Projects Query with ACME Organization Header...")
    acme_headers = {**base_headers, 'X-Organization-Slug': 'acme-corp'}
    try:
        response = requests.post(url, json=projects_query, headers=acme_headers)
        print(f"Status Code: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"ACME Projects: {json.dumps(data, indent=2)}")
        else:
            print(f"Error: {response.text}")
    except Exception as e:
        print(f"Request failed: {e}")
    
    print("\n" + "="*50 + "\n")
    
    print("Testing Projects Query with Tech Startup Organization Header...")
    tech_headers = {**base_headers, 'X-Organization-Slug': 'tech-startup'}
    try:
        response = requests.post(url, json=projects_query, headers=tech_headers)
        print(f"Status Code: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"Tech Startup Projects: {json.dumps(data, indent=2)}")
        else:
            print(f"Error: {response.text}")
    except Exception as e:
        print(f"Request failed: {e}")
    
    print("\n" + "="*50 + "\n")
    
    print("Testing Projects Query without Organization Header (should show all)...")
    try:
        response = requests.post(url, json=projects_query, headers=base_headers)
        print(f"Status Code: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"All Projects: {json.dumps(data, indent=2)}")
        else:
            print(f"Error: {response.text}")
    except Exception as e:
        print(f"Request failed: {e}")

if __name__ == '__main__':
    test_organization_isolation()