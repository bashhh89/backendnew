#!/usr/bin/env python3
"""
AnythingLLM API Connection Verification Script

This script verifies the connection to a specific AnythingLLM instance
by testing the authentication endpoint.
"""

import requests

def verify_anythingllm_connection():
    """
    Verify connection to AnythingLLM instance using API authentication.

    This function:
    1. Sends a GET request to the /v1/auth endpoint
    2. Includes proper authorization headers
    3. Handles different response status codes appropriately
    4. Returns connection verification results
    """

    # Base URL for the AnythingLLM instance
    base_url = "https://ahmad-anything-llm.hj2eou.easypanel.host/api"

    # API key for authentication
    api_key = "816RVMJ-QRKMA8A-MYX3792-EASZMCE"

    # Construct authorization header
    headers = {
        "Authorization": f"Bearer {api_key}"
    }

    try:
        # Make GET request to /v1/auth endpoint
        response = requests.get(
            url=f"{base_url}/v1/auth",
            headers=headers,
            timeout=10
        )

        # Check HTTP status code and handle accordingly
        if response.status_code == 200:
            # Successful authentication
            print("✅ Connection successful!")
            print("🔐 Authentication verified - API key is valid")
            print("\n📥 Response from server:")
            try:
                json_response = response.json()
                print(json_response)
                return True, json_response
            except ValueError:
                print("Response body:", response.text)
                return True, {"message": response.text}
            pass

        elif response.status_code == 403:
            # Forbidden - Invalid or expired API key
            print("❌ Invalid API Key")
            print("🚫 Access denied - Please check your API key")
            return False, {"error": "Invalid API key"}
            pass

        else:
            # Other error status codes
            print(f"❌ Connection failed with status code: {response.status_code}")
            print(f"📝 Response: {response.text}")
            return False, {
                "error": f"HTTP {response.status_code}",
                "message": response.text
            }
            pass

    except requests.exceptions.RequestException as e:
        # Handle network-related errors
        print("❌ Network error occurred:")
        print(f"🔗 Connection error: {str(e)}")
        return False, {"error": "Network error", "message": str(e)}

def main():
    """
    Main function to execute the verification process.
    """
    print("🔍 Verifying connection to AnythingLLM instance...")
    print("=" * 50)

    # Execute verification
    success, result = verify_anythingllm_connection()

    print("=" * 50)
    if success:
        print("✅ Verification completed successfully")
    else:
        print("❌ Verification failed")

    return success

if __name__ == "__main__":
    # Execute the verification script
    success = main()

    # Exit with appropriate status code
    exit(0 if success else 1)
