from django.urls import path

from .views import (
    ChatView,
    ConversationListView,
    LoginView,
    RefreshView,
    RegisterView,
    ResetPasswordView,
)

urlpatterns = [
    path("auth/register/", RegisterView.as_view()),
    path("auth/token/", LoginView.as_view()),
    path("auth/token/refresh/", RefreshView.as_view()),
    path("auth/reset-password/", ResetPasswordView.as_view()),
    path("conversations/", ConversationListView.as_view()),
    path("chat/", ChatView.as_view()),
]
