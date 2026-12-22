import os
from datetime import datetime, timezone

import jwt
from django.conf import settings
from django.contrib.auth.hashers import check_password, make_password
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .authentication import create_tokens
from .mongo import users_collection


class RegisterView(APIView):
    permission_classes = (AllowAny,)

    def post(self, request):
        username = str(request.data.get("username", "")).strip()
        password = str(request.data.get("password", ""))
        if not username or not password:
            return Response({"detail": "Username and password are required."}, status=status.HTTP_400_BAD_REQUEST)
        if users_collection.find_one({"username": username}):
            return Response({"detail": "Username already exists."}, status=status.HTTP_400_BAD_REQUEST)

        account_id = users_collection.insert_one({
            "username": username,
            "password": make_password(password),
            "is_active": True,
            "created_at": datetime.now(timezone.utc),
        }).inserted_id
        return Response({"id": str(account_id), "username": username}, status=status.HTTP_201_CREATED)


class ResetPasswordView(APIView):
    permission_classes = (AllowAny,)

    def post(self, request):
        username = str(request.data.get("username", "")).strip()
        new_password = str(request.data.get("new_password", ""))
        account = users_collection.find_one({"username": username})
        if not account:
            return Response({"detail": "Account not found."}, status=status.HTTP_404_NOT_FOUND)
        if len(new_password) < 8:
            return Response({"detail": "Password must be at least 8 characters."}, status=status.HTTP_400_BAD_REQUEST)

        users_collection.update_one(
            {"_id": account["_id"]},
            {"$set": {"password": make_password(new_password)}},
        )
        return Response({"detail": "Password reset successfully."})


class LoginView(APIView):
    permission_classes = (AllowAny,)

    def post(self, request):
        username = str(request.data.get("username", "")).strip()
        password = str(request.data.get("password", ""))
        account = users_collection.find_one({"username": username})
        if not account or not account.get("is_active", True) or not check_password(password, account["password"]):
            return Response({"detail": "Invalid username or password."}, status=status.HTTP_401_UNAUTHORIZED)
        return Response(create_tokens(username))


class RefreshView(APIView):
    permission_classes = (AllowAny,)

    def post(self, request):
        refresh_token = str(request.data.get("refresh", "")).strip()
        try:
            payload = jwt.decode(refresh_token, settings.SECRET_KEY, algorithms=["HS256"])
        except jwt.PyJWTError:
            return Response({"detail": "Invalid or expired refresh token."}, status=status.HTTP_401_UNAUTHORIZED)
        if payload.get("token_type") != "refresh":
            return Response({"detail": "Invalid token type."}, status=status.HTTP_401_UNAUTHORIZED)
        account = users_collection.find_one({"username": payload.get("sub")})
        if not account:
            return Response({"detail": "User not found."}, status=status.HTTP_401_UNAUTHORIZED)
        return Response(create_tokens(account["username"]))


class ConversationListView(APIView):
    permission_classes = (IsAuthenticated,)

    def get(self, request):
        return Response([])


class ChatView(APIView):
    permission_classes = (IsAuthenticated,)

    def post(self, request):
        message = str(request.data.get("message", "")).strip()
        provider = str(request.data.get("provider", "openai")).lower()
        if not message:
            return Response({"detail": "Message is required."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            if provider == "gemini":
                reply = self._gemini_reply(message)
            else:
                reply = self._openai_reply(message)
        except Exception as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_502_BAD_GATEWAY)

        return Response({"reply": reply})

    @staticmethod
    def _openai_reply(message):
        from openai import OpenAI

        client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
        completion = client.chat.completions.create(
            model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
            messages=[{"role": "user", "content": message}],
        )
        return completion.choices[0].message.content or ""

    @staticmethod
    def _gemini_reply(message):
        from google import genai

        client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
        response = client.models.generate_content(
            model=os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite"),
            contents=message,
        )
        return response.text or ""
