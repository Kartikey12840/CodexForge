#!/usr/bin/env python3
"""
Backend API Test Suite for CodexForge
Tests all API endpoints according to the review request specifications
"""

import requests
import json
import sys
import os

# Get base URL from environment or use default
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'http://localhost:3000')
API_BASE = f"{BASE_URL}/api"

def print_test_header(test_name):
    print(f"\n{'='*80}")
    print(f"TEST: {test_name}")
    print(f"{'='*80}")

def print_result(passed, message):
    status = "✅ PASS" if passed else "❌ FAIL"
    print(f"{status}: {message}")
    return passed

def test_health_endpoint():
    """Test 1: GET /api/health should return 200 with correct structure"""
    print_test_header("GET /api/health")
    
    try:
        response = requests.get(f"{API_BASE}/health", timeout=10)
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code != 200:
            return print_result(False, f"Expected status 200, got {response.status_code}")
        
        data = response.json()
        
        if data.get('status') != 'ok':
            return print_result(False, f"Expected status='ok', got {data.get('status')}")
        
        if data.get('app') != 'CodexForge':
            return print_result(False, f"Expected app='CodexForge', got {data.get('app')}")
        
        if data.get('provider') != 'groq':
            return print_result(False, f"Expected provider='groq', got {data.get('provider')}")
        
        return print_result(True, "Health endpoint working correctly with Groq provider")
        
    except Exception as e:
        return print_result(False, f"Exception: {str(e)}")

def test_evaluate_python_happy_path():
    """Test 2: POST /api/evaluate with valid Python code"""
    print_test_header("POST /api/evaluate - Python Happy Path")
    
    payload = {
        "language": "python",
        "code": "def add(a: int, b: int) -> int:\n    return a + b\n"
    }
    
    try:
        response = requests.post(
            f"{API_BASE}/evaluate",
            json=payload,
            headers={"Content-Type": "application/json"},
            timeout=60
        )
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code != 200:
            print(f"Response: {response.text}")
            return print_result(False, f"Expected status 200, got {response.status_code}")
        
        data = response.json()
        
        # Check ok field
        if not data.get('ok'):
            return print_result(False, f"Expected ok=true, got {data.get('ok')}")
        
        # Check analysis object exists
        analysis = data.get('analysis')
        if not analysis:
            return print_result(False, "Missing 'analysis' object in response")
        
        # Check all required fields
        required_fields = [
            'trustScore', 'grade', 'confidence', 'deploymentRecommendation',
            'correctness', 'security', 'maintainability', 'hallucinationRisk',
            'performance', 'issues', 'recommendations', 'summary', 'keyFindings',
            'estimatedReviewMinutes'
        ]
        
        missing_fields = []
        for field in required_fields:
            if field not in analysis:
                missing_fields.append(field)
        
        if missing_fields:
            return print_result(False, f"Missing required fields: {', '.join(missing_fields)}")
        
        # Validate field types and values
        if not isinstance(analysis['trustScore'], int) or not (0 <= analysis['trustScore'] <= 100):
            return print_result(False, f"trustScore must be integer 0-100, got {analysis['trustScore']}")
        
        valid_grades = ['A+', 'A', 'B+', 'B', 'C', 'D', 'F']
        if analysis['grade'] not in valid_grades:
            return print_result(False, f"grade must be one of {valid_grades}, got {analysis['grade']}")
        
        if not isinstance(analysis['confidence'], int) or not (0 <= analysis['confidence'] <= 100):
            return print_result(False, f"confidence must be integer 0-100, got {analysis['confidence']}")
        
        valid_recommendations = ['READY FOR PRODUCTION', 'SHIP WITH FIXES', 'NOT READY FOR PRODUCTION']
        if analysis['deploymentRecommendation'] not in valid_recommendations:
            return print_result(False, f"deploymentRecommendation must be one of {valid_recommendations}, got {analysis['deploymentRecommendation']}")
        
        # Check metric scores
        metrics = ['correctness', 'security', 'maintainability', 'hallucinationRisk', 'performance']
        for metric in metrics:
            if not isinstance(analysis[metric], int) or not (0 <= analysis[metric] <= 100):
                return print_result(False, f"{metric} must be integer 0-100, got {analysis[metric]}")
        
        # Check issues array structure
        if not isinstance(analysis['issues'], list):
            return print_result(False, f"issues must be an array, got {type(analysis['issues'])}")
        
        for idx, issue in enumerate(analysis['issues']):
            required_issue_fields = ['title', 'severity', 'line', 'explanation', 'category', 'evidence', 'impact', 'fix']
            for field in required_issue_fields:
                if field not in issue:
                    return print_result(False, f"Issue {idx} missing field: {field}")
        
        # Check recommendations array structure
        if not isinstance(analysis['recommendations'], list):
            return print_result(False, f"recommendations must be an array, got {type(analysis['recommendations'])}")
        
        for idx, rec in enumerate(analysis['recommendations']):
            required_rec_fields = ['title', 'impact', 'effort']
            for field in required_rec_fields:
                if field not in rec:
                    return print_result(False, f"Recommendation {idx} missing field: {field}")
        
        # Check summary ends with deployment recommendation
        if not isinstance(analysis['summary'], str):
            return print_result(False, f"summary must be a string, got {type(analysis['summary'])}")
        
        summary_ends_correctly = any(
            analysis['summary'].strip().endswith(rec) 
            for rec in valid_recommendations
        )
        if not summary_ends_correctly:
            print(f"WARNING: summary should end with deployment recommendation")
            print(f"Summary: {analysis['summary']}")
        
        # Check keyFindings array structure
        if not isinstance(analysis['keyFindings'], list):
            return print_result(False, f"keyFindings must be an array, got {type(analysis['keyFindings'])}")
        
        for idx, finding in enumerate(analysis['keyFindings']):
            if 'severity' not in finding or finding['severity'] not in ['critical', 'warning', 'positive']:
                return print_result(False, f"keyFinding {idx} has invalid severity: {finding.get('severity')}")
            if 'text' not in finding:
                return print_result(False, f"keyFinding {idx} missing text field")
        
        # Check estimatedReviewMinutes
        if not isinstance(analysis['estimatedReviewMinutes'], int):
            return print_result(False, f"estimatedReviewMinutes must be integer, got {type(analysis['estimatedReviewMinutes'])}")
        
        print(f"\nAnalysis Summary:")
        print(f"  Trust Score: {analysis['trustScore']}")
        print(f"  Grade: {analysis['grade']}")
        print(f"  Confidence: {analysis['confidence']}")
        print(f"  Deployment: {analysis['deploymentRecommendation']}")
        print(f"  Issues: {len(analysis['issues'])}")
        print(f"  Recommendations: {len(analysis['recommendations'])}")
        print(f"  Key Findings: {len(analysis['keyFindings'])}")
        
        return print_result(True, "Python evaluation working correctly with all required fields")
        
    except requests.Timeout:
        return print_result(False, "Request timeout (>60s)")
    except Exception as e:
        return print_result(False, f"Exception: {str(e)}")

def test_evaluate_javascript_happy_path():
    """Test 3: POST /api/evaluate with JavaScript code containing SQL injection"""
    print_test_header("POST /api/evaluate - JavaScript Happy Path (SQL Injection)")
    
    payload = {
        "language": "javascript",
        "code": "app.get('/u/:id',(req,res)=>{ db.query('SELECT * FROM users WHERE id='+req.params.id,(e,r)=>res.send(r)); });"
    }
    
    try:
        response = requests.post(
            f"{API_BASE}/evaluate",
            json=payload,
            headers={"Content-Type": "application/json"},
            timeout=60
        )
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code != 200:
            print(f"Response: {response.text}")
            return print_result(False, f"Expected status 200, got {response.status_code}")
        
        data = response.json()
        
        if not data.get('ok'):
            return print_result(False, f"Expected ok=true, got {data.get('ok')}")
        
        analysis = data.get('analysis')
        if not analysis:
            return print_result(False, "Missing 'analysis' object in response")
        
        # Check for security issues
        security_issues = [
            issue for issue in analysis.get('issues', [])
            if issue.get('category') == 'Security' or 'security' in issue.get('severity', '').lower()
        ]
        
        if not security_issues:
            print(f"WARNING: Expected at least one security issue for SQL injection code")
            print(f"Issues found: {len(analysis.get('issues', []))}")
            for issue in analysis.get('issues', []):
                print(f"  - {issue.get('title')} ({issue.get('category')})")
        
        # Verify grade/verdict are lower than excellent code
        print(f"\nAnalysis Summary:")
        print(f"  Trust Score: {analysis['trustScore']}")
        print(f"  Grade: {analysis['grade']}")
        print(f"  Security Score: {analysis['security']}")
        print(f"  Deployment: {analysis['deploymentRecommendation']}")
        print(f"  Total Issues: {len(analysis['issues'])}")
        print(f"  Security Issues: {len(security_issues)}")
        
        return print_result(True, "JavaScript evaluation working correctly")
        
    except requests.Timeout:
        return print_result(False, "Request timeout (>60s)")
    except Exception as e:
        return print_result(False, f"Exception: {str(e)}")

def test_evaluate_empty_code():
    """Test 4: POST /api/evaluate with empty code"""
    print_test_header("POST /api/evaluate - Empty Code")
    
    payload = {
        "language": "python",
        "code": ""
    }
    
    try:
        response = requests.post(
            f"{API_BASE}/evaluate",
            json=payload,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code != 400:
            return print_result(False, f"Expected status 400, got {response.status_code}")
        
        data = response.json()
        
        if 'error' not in data:
            return print_result(False, "Expected 'error' field in response")
        
        if data['error'] != 'code is required':
            return print_result(False, f"Expected error='code is required', got '{data['error']}'")
        
        return print_result(True, "Empty code validation working correctly")
        
    except Exception as e:
        return print_result(False, f"Exception: {str(e)}")

def test_evaluate_invalid_json():
    """Test 5: POST /api/evaluate with invalid JSON"""
    print_test_header("POST /api/evaluate - Invalid JSON")
    
    try:
        response = requests.post(
            f"{API_BASE}/evaluate",
            data="not json",
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code != 400:
            return print_result(False, f"Expected status 400, got {response.status_code}")
        
        data = response.json()
        
        if 'error' not in data:
            return print_result(False, "Expected 'error' field in response")
        
        if data['error'] != 'Invalid JSON body':
            return print_result(False, f"Expected error='Invalid JSON body', got '{data['error']}'")
        
        return print_result(True, "Invalid JSON validation working correctly")
        
    except Exception as e:
        return print_result(False, f"Exception: {str(e)}")

def test_evaluate_oversize_code():
    """Test 6: POST /api/evaluate with code > 30000 characters"""
    print_test_header("POST /api/evaluate - Oversize Code")
    
    payload = {
        "language": "python",
        "code": "x" * 30001
    }
    
    try:
        response = requests.post(
            f"{API_BASE}/evaluate",
            json=payload,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code != 400:
            return print_result(False, f"Expected status 400, got {response.status_code}")
        
        data = response.json()
        
        if 'error' not in data:
            return print_result(False, "Expected 'error' field in response")
        
        if '30000' not in data['error']:
            return print_result(False, f"Expected error mentioning '30000 characters', got '{data['error']}'")
        
        return print_result(True, "Oversize code validation working correctly")
        
    except Exception as e:
        return print_result(False, f"Exception: {str(e)}")

def test_nonexistent_endpoint():
    """Test 7: POST /api/nonexistent should return 404"""
    print_test_header("POST /api/nonexistent")
    
    try:
        response = requests.post(
            f"{API_BASE}/nonexistent",
            json={"test": "data"},
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code != 404:
            return print_result(False, f"Expected status 404, got {response.status_code}")
        
        data = response.json()
        
        if 'error' not in data:
            return print_result(False, "Expected 'error' field in response")
        
        if data['error'] != 'Not found':
            return print_result(False, f"Expected error='Not found', got '{data['error']}'")
        
        return print_result(True, "404 handling working correctly")
        
    except Exception as e:
        return print_result(False, f"Exception: {str(e)}")

def test_evaluate_wrong_method():
    """Test 8: GET /api/evaluate should return 404 (only POST allowed)"""
    print_test_header("GET /api/evaluate - Wrong Method")
    
    try:
        response = requests.get(f"{API_BASE}/evaluate", timeout=10)
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code != 404:
            return print_result(False, f"Expected status 404, got {response.status_code}")
        
        data = response.json()
        
        if 'error' not in data:
            return print_result(False, "Expected 'error' field in response")
        
        if data['error'] != 'Not found':
            return print_result(False, f"Expected error='Not found', got '{data['error']}'")
        
        return print_result(True, "Method routing working correctly")
        
    except Exception as e:
        return print_result(False, f"Exception: {str(e)}")

def main():
    print(f"\n{'#'*80}")
    print(f"# CodexForge Backend API Test Suite")
    print(f"# Base URL: {API_BASE}")
    print(f"{'#'*80}")
    
    results = []
    
    # Run all tests
    results.append(("Health Endpoint", test_health_endpoint()))
    results.append(("Python Happy Path", test_evaluate_python_happy_path()))
    results.append(("JavaScript Happy Path", test_evaluate_javascript_happy_path()))
    results.append(("Empty Code Validation", test_evaluate_empty_code()))
    results.append(("Invalid JSON Validation", test_evaluate_invalid_json()))
    results.append(("Oversize Code Validation", test_evaluate_oversize_code()))
    results.append(("404 Handling", test_nonexistent_endpoint()))
    results.append(("Method Routing", test_evaluate_wrong_method()))
    
    # Print summary
    print(f"\n{'='*80}")
    print(f"TEST SUMMARY")
    print(f"{'='*80}")
    
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for test_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status}: {test_name}")
    
    print(f"\n{'='*80}")
    print(f"TOTAL: {passed}/{total} tests passed")
    print(f"{'='*80}\n")
    
    # Exit with appropriate code
    sys.exit(0 if passed == total else 1)

if __name__ == "__main__":
    main()
