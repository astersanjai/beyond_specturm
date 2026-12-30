from django.views.generic import TemplateView
from events.models import Event
from team.models import TeamMember

class HomeView(TemplateView):
    template_name = 'core/home.html'

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        # Fetch upcoming events
        context['upcoming_events'] = Event.objects.filter(is_upcoming=True)[:3]
        # Fetch core team members
        context['core_team'] = TeamMember.objects.filter(is_core=True)[:3]
        return context


class AboutLogoView(TemplateView):
    template_name = 'core/about_logo.html'
