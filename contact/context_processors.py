from .models import ContactInfo

OFFICIAL_SOCIAL_LINKS = {
    'linkedin': 'https://www.linkedin.com/company/beyond-specturm-astronomy-astrophysics-club',
    'instagram': 'https://www.instagram.com/beyondspectrum._?utm_source=ig_web_button_share_sheet&gwpx=ZDNlZDc0MzIxNw==',
    'youtube': 'https://www.youtube.com/@BeyondSpectrumAstrophysicsClub',
    'whatsapp': 'https://whatsapp.com/channel/0029VbDRiko11ulRZSFkEi0i',
}


def global_contact_info(request):
    contact_info = ContactInfo.objects.first()
    social_links = {
        name: getattr(contact_info, f'{name}_url', None) or url
        for name, url in OFFICIAL_SOCIAL_LINKS.items()
    }

    return {
        'global_contact': contact_info,
        'social_links': social_links,
    }
