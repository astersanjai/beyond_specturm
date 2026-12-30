import os
import django
import datetime

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'beyond_spectrum.settings')
django.setup()

from contact.models import ContactInfo, ContactMessage
from team.models import TeamMember
from events.models import Event
from gallery.models import GalleryItem

def populate():
    print("Initiating cosmic alignment... (Populating database)")

    # 1. Contact Info
    contact, created = ContactInfo.objects.get_or_create(
        email='info@beyondspectrum.org',
        defaults={
            'linkedin_url': 'https://linkedin.com/company/beyond-spectrum',
            'instagram_url': 'https://instagram.com/beyond_spectrum',
            'youtube_url': 'https://youtube.com/c/beyond_spectrum',
            'whatsapp_url': 'https://chat.whatsapp.com/beyond-spectrum'
        }
    )
    if created:
        print("Contact info channels initialized.")
    else:
        print("Contact info channels already exist.")

    # 2. Team Members
    members_data = [
        {
            'name': 'Dr. Elena Rostova',
            'role': 'Club President & Astrophysicist',
            'bio': 'Elena is a PhD researcher in observational cosmology. She coordinates our deep-field observation schedules and telescope acquisitions.',
            'is_core': True,
            'order': 1
        },
        {
            'name': 'Marcus Vance',
            'role': 'Technical Lead & Astrophotographer',
            'bio': 'Marcus specializes in narrow-band nebulae imaging and custom optical mount designs. He maintains our database of night sky targets.',
            'is_core': True,
            'order': 2
        },
        {
            'name': 'Sarah Jenkins',
            'role': 'Operations Coordinator',
            'bio': 'Sarah manages event logistics and permissions for dark sky stargazing trips. She runs our public astrophysics outreach campaigns.',
            'is_core': True,
            'order': 3
        },
        {
            'name': 'Prof. Arthur Pendelton',
            'role': 'Faculty Advisor',
            'bio': 'Professor of Astronomy at the university, providing academic review and guest lecture connections.',
            'is_core': False,
            'order': 4
        }
    ]

    for m in members_data:
        member, created = TeamMember.objects.get_or_create(
            name=m['name'],
            defaults={
                'role': m['role'],
                'bio': m['bio'],
                'is_core': m['is_core'],
                'order': m['order']
            }
        )
        if created:
            print(f"Enlisted team member: {m['name']}")

    # 3. Events
    events_data = [
        {
            'title': 'Stargazing the Perseids Meteor Shower',
            'description': 'Join us in the high plains for an overnight observation of the annual Perseids peak. We will set up wide-field capture trackers and offer telescope workshops. Bring warm clothing and sleeping bags.',
            'event_date': datetime.date(2026, 8, 12),
            'event_time': datetime.time(20, 0),
            'venue': 'Valley Dark Sky Park, Site B',
            'mode': 'IN_PERSON',
            'price': 0.00,
            'registration_link': 'https://forms.gle/meteor-perseids-2026',
            'is_upcoming': True
        },
        {
            'title': 'Astrophysics Colloquium: Event Horizon Optics',
            'description': 'A technical lecture reviewing recent advancements in Event Horizon Telescope imaging. We will discuss sub-millimeter interferometry and computational reconstruction algorithms.',
            'event_date': datetime.date(2026, 9, 5),
            'event_time': datetime.time(18, 30),
            'venue': 'Science Hall, Room 402 / Zoom Link',
            'mode': 'ONLINE',
            'price': 0.00,
            'registration_link': 'https://forms.gle/event-horizon-colloquium',
            'is_upcoming': True
        },
        {
            'title': 'Telescope Collimation & Setup Workshop',
            'description': 'A practical hands-on workshop guiding members on how to align mirrors, balance mounts, and connect CCD cameras for astrophotography.',
            'event_date': datetime.date(2026, 6, 10),
            'event_time': datetime.time(15, 00),
            'venue': 'University South Lawn',
            'mode': 'IN_PERSON',
            'price': 5.00,
            'registration_link': 'https://forms.gle/telescope-collimation-2026',
            'is_upcoming': False
        }
    ]

    for e in events_data:
        event, created = Event.objects.get_or_create(
            title=e['title'],
            defaults={
                'description': e['description'],
                'event_date': e['event_date'],
                'event_time': e['event_time'],
                'venue': e['venue'],
                'mode': e['mode'],
                'price': e['price'],
                'registration_link': e['registration_link'],
                'is_upcoming': e['is_upcoming']
            }
        )
        if created:
            print(f"Scheduled event: {e['title']}")

    # 4. Gallery Items (Using blank placeholder or sample data)
    gallery_data = [
        {
            'title': 'The Heart Nebula (IC 1805)',
            'description': 'An emission nebula in the constellation Cassiopeia. Captured using a 130mm refractor telescope with 6 hours of total exposure.',
            'category': 'ASTROPHOTOGRAPHY'
        },
        {
            'title': 'Valley Dark Sky Park Camp',
            'description': 'Beyond Spectrum members preparing the primary Schmidt-Cassegrain telescope during the summer observation campaign.',
            'category': 'CLUB_IMAGES'
        }
    ]

    for g in gallery_data:
        # GalleryItem has an image field, we create record without image files initially or let user upload
        item, created = GalleryItem.objects.get_or_create(
            title=g['title'],
            defaults={
                'description': g['description'],
                'category': g['category'],
                # Image will be blank/none initially, but model has ImageField. We can upload in admin panel.
            }
        )
        if created:
            print(f"Archived gallery item: {g['title']}")

    print("Cosmic alignment complete. Telemetry initialized successfully!")

if __name__ == '__main__':
    populate()
