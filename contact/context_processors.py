from .models import ContactInfo

def global_contact_info(request):
    return {
        'global_contact': ContactInfo.objects.first()
    }
