"""Validation errors reported by the API."""

def require(condition, message="Invalid request", status=400):
    if not condition:
        raise ValueError(message, status)
