from django.urls import path
from . import views

app_name = 'core'

urlpatterns = [
    path('', views.HomeView.as_view(), name='home'),
    path('about-logo/', views.AboutLogoView.as_view(), name='about_logo'),
]
