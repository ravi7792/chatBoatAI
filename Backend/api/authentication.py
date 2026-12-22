from datetime import datetime, timedelta, timezone

import jwt
from django.conf import settings
from django.contrib.auth.models import User
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed

from .mongo import users_collection


def create_tokens(username):
    now = datetime.now(timezone.utc)
    access = jwt.encode(
        {"sub": username, "token_type": "access", "exp": now + timedelta(minutes=60)},
        settings.SECRET_KEY,
        algorithm="HS256",
    )
    refresh = jwt.encode(
        {"sub": username, "token_type": "refresh", "exp": now + timedelta(days=7)},
        settings.SECRET_KEY,
        algorithm="HS256",
    )
    return {"access": access, "refresh": refresh}


class MongoJWTAuthentication(BaseAuthentication):
    def authenticate(self, request):
        header = request.headers.get("Authorization")
        if not header:
            return None

        parts = header.split()
        if len(parts) != 2 or parts[0].lower() != "bearer":
            raise AuthenticationFailed("Invalid authorization header.")

        try:
            payload = jwt.decode(parts[1], settings.SECRET_KEY, algorithms=["HS256"])
        except jwt.PyJWTError as exc:
            raise AuthenticationFailed("Invalid or expired token.") from exc

        if payload.get("token_type") != "access":
            raise AuthenticationFailed("Invalid token type.")

        account = users_collection.find_one({"username": payload.get("sub")})
        if not account:
            raise AuthenticationFailed("User not found.")

        user = User(username=account["username"])
        user.pk = str(account["_id"])
        user.is_active = account.get("is_active", True)
        return user, payload
