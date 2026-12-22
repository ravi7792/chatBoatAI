"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from pathlib import Path

from django.http import FileResponse, Http404
from django.urls import include, path, re_path


def frontend(request, path=""):
    frontend_dist = Path(__file__).resolve().parent.parent / "frontend_dist"
    index_file = frontend_dist / "index.html"
    if not index_file.exists():
        raise Http404("Frontend build not found.")
    return FileResponse(index_file.open("rb"), content_type="text/html")

urlpatterns = [
    path('api/', include('api.urls')),
    re_path(r"^(?!api(?:/|$)).*$", frontend),
]
