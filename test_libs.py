import sys
with open("test_results.txt", "w") as f:
    try:
        import fastapi
        import uvicorn
        import firebase_admin
        f.write("SUCCESS: fastapi, uvicorn, firebase_admin are available")
    except ImportError as e:
        f.write(f"FAILURE: {e}")
