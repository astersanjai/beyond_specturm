from django import forms
from events.models import Event
from team.models import TeamMember
from gallery.models import GalleryItem
from contact.models import ContactInfo

class EventForm(forms.ModelForm):
    class Meta:
        model = Event
        fields = ['title', 'description', 'poster', 'event_date', 'event_time', 'venue', 'mode', 'price', 'registration_link', 'is_upcoming']
        widgets = {
            'title': forms.TextInput(attrs={'class': 'form-control cosmic-input'}),
            'description': forms.Textarea(attrs={'class': 'form-control cosmic-input', 'rows': 4}),
            'poster': forms.ClearableFileInput(attrs={'class': 'form-control cosmic-input'}),
            'event_date': forms.DateInput(attrs={'class': 'form-control cosmic-input', 'type': 'date'}),
            'event_time': forms.TimeInput(attrs={'class': 'form-control cosmic-input', 'type': 'time'}),
            'venue': forms.TextInput(attrs={'class': 'form-control cosmic-input'}),
            'mode': forms.Select(attrs={'class': 'form-select cosmic-input'}),
            'price': forms.NumberInput(attrs={'class': 'form-control cosmic-input', 'step': '0.01'}),
            'registration_link': forms.URLInput(attrs={'class': 'form-control cosmic-input'}),
            'is_upcoming': forms.CheckboxInput(attrs={'class': 'form-check-input'}),
        }

class TeamMemberForm(forms.ModelForm):
    class Meta:
        model = TeamMember
        fields = ['name', 'role', 'bio', 'photo', 'social_linkedin', 'social_instagram', 'social_email', 'is_core', 'order']
        widgets = {
            'name': forms.TextInput(attrs={'class': 'form-control cosmic-input'}),
            'role': forms.TextInput(attrs={'class': 'form-control cosmic-input'}),
            'bio': forms.Textarea(attrs={'class': 'form-control cosmic-input', 'rows': 4}),
            'photo': forms.ClearableFileInput(attrs={'class': 'form-control cosmic-input'}),
            'social_linkedin': forms.URLInput(attrs={'class': 'form-control cosmic-input'}),
            'social_instagram': forms.URLInput(attrs={'class': 'form-control cosmic-input'}),
            'social_email': forms.EmailInput(attrs={'class': 'form-control cosmic-input'}),
            'is_core': forms.CheckboxInput(attrs={'class': 'form-check-input'}),
            'order': forms.NumberInput(attrs={'class': 'form-control cosmic-input'}),
        }

8 
class GalleryItemForm(forms.ModelForm):
    class Meta:
        model = GalleryItem
        fields = ['title', 'description', 'image', 'category']
        widgets = {
            'title': forms.TextInput(attrs={'class': 'form-control cosmic-input'}),
            'description': forms.Textarea(attrs={'class': 'form-control cosmic-input', 'rows': 3}),
            'image': forms.ClearableFileInput(attrs={'class': 'form-control cosmic-input'}),
            'category': forms.Select(attrs={'class': 'form-select cosmic-input'}),
        }


class ContactInfoForm(forms.ModelForm):
    class Meta:
        model = ContactInfo
        fields = ['email', 'linkedin_url', 'instagram_url', 'youtube_url', 'whatsapp_url']
        widgets = {
            'email': forms.EmailInput(attrs={'class': 'form-control cosmic-input'}),
            'linkedin_url': forms.URLInput(attrs={'class': 'form-control cosmic-input'}),
            'instagram_url': forms.URLInput(attrs={'class': 'form-control cosmic-input'}),
            'youtube_url': forms.URLInput(attrs={'class': 'form-control cosmic-input'}),
            'whatsapp_url': forms.URLInput(attrs={'class': 'form-control cosmic-input'}),
        }
