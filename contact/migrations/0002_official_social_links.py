from django.db import migrations


SOCIAL_LINKS = {
    'linkedin_url': 'https://www.linkedin.com/company/beyond-specturm-astronomy-astrophysics-club',
    'instagram_url': 'https://www.instagram.com/beyondspectrum._?utm_source=ig_web_button_share_sheet&gwpx=ZDNlZDc0MzIxNw==',
    'youtube_url': 'https://www.youtube.com/@BeyondSpectrumAstrophysicsClub',
    'whatsapp_url': 'https://whatsapp.com/channel/0029VbDRiko11ulRZSFkEi0i',
}


def update_official_social_links(apps, schema_editor):
    contact_info = apps.get_model('contact', 'ContactInfo')
    contact_info.objects.all().update(**SOCIAL_LINKS)


class Migration(migrations.Migration):

    dependencies = [
        ('contact', '0001_initial'),
    ]

    operations = [
        migrations.RunPython(update_official_social_links, migrations.RunPython.noop),
    ]
