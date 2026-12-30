from django.shortcuts import render, redirect, get_object_or_404
from django.views import View
from django.views.generic import ListView, CreateView, UpdateView, DeleteView
from django.contrib.auth.views import LoginView
from django.contrib.auth import logout
from django.contrib.auth.mixins import LoginRequiredMixin
from django.urls import reverse_lazy

from events.models import Event
from team.models import TeamMember
from gallery.models import GalleryItem
from contact.models import ContactMessage, ContactInfo

from .forms import EventForm, TeamMemberForm, GalleryItemForm, ContactInfoForm

# Authentication
class AdminLoginView(LoginView):
    template_name = 'custom_admin/login.html'
    redirect_authenticated_user = True
    
    def get_success_url(self):
        return reverse_lazy('custom_admin:dashboard')


class AdminLogoutView(View):
    def get(self, request, *args, **kwargs):
        logout(request)
        return redirect('core:home')
    def post(self, request, *args, **kwargs):
        logout(request)
        return redirect('core:home')


# Dashboard Main
class DashboardView(LoginRequiredMixin, View):
    login_url = reverse_lazy('custom_admin:login')
    template_name = 'custom_admin/dashboard.html'

    def get(self, request, *args, **kwargs):
        context = {
            'total_events': Event.objects.count(),
            'upcoming_events_count': Event.objects.filter(is_upcoming=True).count(),
            'total_team': TeamMember.objects.count(),
            'total_gallery': GalleryItem.objects.count(),
            'total_messages': ContactMessage.objects.count(),
            'unread_messages_count': ContactMessage.objects.filter(is_read=False).count(),
            'recent_messages': ContactMessage.objects.order_by('-submitted_at')[:5],
        }
        return render(request, self.template_name, context)


# Event CRUD
class AdminEventListView(LoginRequiredMixin, ListView):
    login_url = reverse_lazy('custom_admin:login')
    model = Event
    template_name = 'custom_admin/event_list.html'
    context_object_name = 'events'


class AdminEventCreateView(LoginRequiredMixin, CreateView):
    login_url = reverse_lazy('custom_admin:login')
    model = Event
    form_class = EventForm
    template_name = 'custom_admin/event_form.html'
    success_url = reverse_lazy('custom_admin:event_list')


class AdminEventUpdateView(LoginRequiredMixin, UpdateView):
    login_url = reverse_lazy('custom_admin:login')
    model = Event
    form_class = EventForm
    template_name = 'custom_admin/event_form.html'
    success_url = reverse_lazy('custom_admin:event_list')


class AdminEventDeleteView(LoginRequiredMixin, DeleteView):
    login_url = reverse_lazy('custom_admin:login')
    model = Event
    template_name = 'custom_admin/event_confirm_delete.html'
    success_url = reverse_lazy('custom_admin:event_list')


# Team CRUD
class AdminTeamListView(LoginRequiredMixin, ListView):
    login_url = reverse_lazy('custom_admin:login')
    model = TeamMember
    template_name = 'custom_admin/team_list.html'
    context_object_name = 'members'


class AdminTeamCreateView(LoginRequiredMixin, CreateView):
    login_url = reverse_lazy('custom_admin:login')
    model = TeamMember
    form_class = TeamMemberForm
    template_name = 'custom_admin/team_form.html'
    success_url = reverse_lazy('custom_admin:team_list')


class AdminTeamUpdateView(LoginRequiredMixin, UpdateView):
    login_url = reverse_lazy('custom_admin:login')
    model = TeamMember
    form_class = TeamMemberForm
    template_name = 'custom_admin/team_form.html'
    success_url = reverse_lazy('custom_admin:team_list')


class AdminTeamDeleteView(LoginRequiredMixin, DeleteView):
    login_url = reverse_lazy('custom_admin:login')
    model = TeamMember
    template_name = 'custom_admin/team_confirm_delete.html'
    success_url = reverse_lazy('custom_admin:team_list')


# Gallery CRUD
class AdminGalleryListView(LoginRequiredMixin, ListView):
    login_url = reverse_lazy('custom_admin:login')
    model = GalleryItem
    template_name = 'custom_admin/gallery_list.html'
    context_object_name = 'items'


class AdminGalleryCreateView(LoginRequiredMixin, CreateView):
    login_url = reverse_lazy('custom_admin:login')
    model = GalleryItem
    form_class = GalleryItemForm
    template_name = 'custom_admin/gallery_form.html'
    success_url = reverse_lazy('custom_admin:gallery_list')


class AdminGalleryUpdateView(LoginRequiredMixin, UpdateView):
    login_url = reverse_lazy('custom_admin:login')
    model = GalleryItem
    form_class = GalleryItemForm
    template_name = 'custom_admin/gallery_form.html'
    success_url = reverse_lazy('custom_admin:gallery_list')


class AdminGalleryDeleteView(LoginRequiredMixin, DeleteView):
    login_url = reverse_lazy('custom_admin:login')
    model = GalleryItem
    template_name = 'custom_admin/gallery_confirm_delete.html'
    success_url = reverse_lazy('custom_admin:gallery_list')


# Message Handling
class AdminMessageListView(LoginRequiredMixin, ListView):
    login_url = reverse_lazy('custom_admin:login')
    model = ContactMessage
    template_name = 'custom_admin/message_list.html'
    context_object_name = 'messages'


class AdminMessageMarkReadView(LoginRequiredMixin, View):
    login_url = reverse_lazy('custom_admin:login')
    
    def post(self, request, pk, *args, **kwargs):
        msg = get_object_or_404(ContactMessage, pk=pk)
        msg.is_read = True
        msg.save()
        return redirect('custom_admin:message_list')


class AdminMessageDeleteView(LoginRequiredMixin, DeleteView):
    login_url = reverse_lazy('custom_admin:login')
    model = ContactMessage
    template_name = 'custom_admin/message_confirm_delete.html'
    success_url = reverse_lazy('custom_admin:message_list')


# Contact Settings singleton edit
class AdminContactInfoUpdateView(LoginRequiredMixin, View):
    login_url = reverse_lazy('custom_admin:login')
    template_name = 'custom_admin/contact_info_form.html'

    def get(self, request, *args, **kwargs):
        contact_info = ContactInfo.objects.first()
        if not contact_info:
            contact_info = ContactInfo.objects.create(email='info@beyondspectrum.org')
        form = ContactInfoForm(instance=contact_info)
        return render(request, self.template_name, {'form': form})

    def post(self, request, *args, **kwargs):
        contact_info = ContactInfo.objects.first()
        form = ContactInfoForm(request.POST, instance=contact_info)
        if form.is_valid():
            form.save()
            return redirect('custom_admin:dashboard')
        return render(request, self.template_name, {'form': form})
