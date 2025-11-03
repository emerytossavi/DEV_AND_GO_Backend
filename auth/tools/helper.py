from flask import current_app

def trim_input(data: dict) -> dict:
    if not data:
        return {}
    cleaned = {}
    for key, value in data.items():
        if isinstance(value, str):
            cleaned[key] = value.strip()
        else:
            cleaned[key] = value
    return cleaned


def hash_password(password: str) -> str:
    return current_app.bcrypt.generate_password_hash(password.encode('utf-8')).decode('utf-8')


def check_password(password: str, hashed: str) -> bool:
    bcrypt = current_app.bcrypt
    return bcrypt.check_password_hash(hashed, password)

def is_valid_email(email: str) -> bool:
    if '@' in email and '.' in email:
        local_part, domain = email.split('@', 1)
        if local_part and domain:
            if '.' in domain:
                return True
    return False