import requests
import json

def test_graphql_api():
    """Test GraphQL API endpoints"""
    url = 'http://127.0.0.1:8000/api/graphql/'
    headers = {'Content-Type': 'application/json'}
    
    # Test organizations query
    organizations_query = {
        "query": "{ organizations { id name slug contactEmail } }"
    }
    
    print("Testing Organizations Query...")
    try:
        response = requests.post(url, json=organizations_query, headers=headers)
        print(f"Status Code: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"Response: {json.dumps(data, indent=2)}")
        else:
            print(f"Error: {response.text}")
    except Exception as e:
        print(f"Request failed: {e}")
    
    print("\n" + "="*50 + "\n")
    
    # Test projects query
    projects_query = {
        "query": "{ projects { id name description status organization { name } } }"
    }
    
    print("Testing Projects Query...")
    try:
        response = requests.post(url, json=projects_query, headers=headers)
        print(f"Status Code: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"Response: {json.dumps(data, indent=2)}")
        else:
            print(f"Error: {response.text}")
    except Exception as e:
        print(f"Request failed: {e}")
    
    print("\n" + "="*50 + "\n")
    
    # Test tasks query
    tasks_query = {
        "query": "{ tasks { id title description status priority project { name } } }"
    }
    
    print("Testing Tasks Query...")
    try:
        response = requests.post(url, json=tasks_query, headers=headers)
        print(f"Status Code: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"Response: {json.dumps(data, indent=2)}")
        else:
            print(f"Error: {response.text}")
    except Exception as e:
        print(f"Request failed: {e}")

if __name__ == '__main__':
    test_graphql_api()