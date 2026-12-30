from django.views.generic import ListView
from .models import TeamMember

class TeamListView(ListView):
    model = TeamMember
    template_name = 'team/team_list.html'
    context_object_name = 'team_members'

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['core_committee'] = TeamMember.objects.filter(is_core=True)
        context['honorable_members'] = TeamMember.objects.filter(is_core=False)
        return context
    def get_queryset(self):
        return TeamMember.objects.all().order_by('name')
