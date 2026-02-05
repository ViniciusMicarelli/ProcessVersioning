def send_verification_email(email: str, token: str):
    verification_link = f"http://localhost:8001/user/verify/{token}"
    print(f"\n--- [MOCK EMAIL] ---")
    print(f"To: {email}")
    print(f"Subject: Confirm your account")
    print(f"Message: Click the link to verify your account: {verification_link}")
    print(f"--------------------\n")
