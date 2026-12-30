from django.urls import path
from . import views

app_name = 'custom_admin'

urlpatterns = [
    # Auth
    path('login/', views.AdminLoginView.as_view(), name='login'),
    path('logout/', views.AdminLogoutView.as_view(), name='logout'),
    
    # Dashboard Home
    path('', views.DashboardView.as_view(), name='dashboard'),
    
    # Event CRUD
    path('events/', views.AdminEventListView.as_view(), name='event_list'),
    path('events/create/', views.AdminEventCreateView.as_view(), name='event_create'),
    path('events/<int:pk>/update/', views.AdminEventUpdateView.as_view(), name='event_update'),
    path('events/<int:pk>/delete/', views.AdminEventDeleteView.as_view(), name='event_delete'),
    
    # Team Member CRUD
    path('team/', views.AdminTeamListView.as_view(), name='team_list'),
    path('team/create/', views.AdminTeamCreateView.as_view(), name='team_create'),
    path('team/<int:pk>/update/', views.AdminTeamUpdateView.as_view(), name='team_update'),
    path('team/<int:pk>/delete/', views.AdminTeamDeleteView.as_view(), name='team_delete'),
    
    # Gallery Item CRUD
    path('gallery/', views.AdminGalleryListView.as_view(), name='gallery_list'),
    path('gallery/create/', views.AdminGalleryCreateView.as_view(), name='gallery_create'),
    path('gallery/<int:pk>/update/', views.AdminGalleryUpdateView.as_view(), name='gallery_update'),
    path('gallery/<int:pk>/delete/', views.AdminGalleryDeleteView.as_view(), name='gallery_delete'),
    
    # Messages list and actions
    path('messages/', views.AdminMessageListView.as_view(), name='message_list'),
    path('messages/<int:pk>/read/', views.AdminMessageMarkReadView.as_view(), name='message_read'),
    path('messages/<int:pk>/delete/', views.AdminMessageDeleteView.as_view(), name='message_delete'),
    
    # Contact settings
    path('contact-info/', views.AdminContactInfoUpdateView.as_view(), name='contact_info_update'),
]
