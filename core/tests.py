from django.test import TestCase
from django.urls import reverse

class NavigationTests(TestCase):
    def test_localhost_host_is_allowed(self):
        response = self.client.get(reverse('core:home'), HTTP_HOST='127.0.0.1:8000')
        self.assertEqual(response.status_code, 200)

    def test_homepage_resolves(self):
        response = self.client.get(reverse('core:home'))
        self.assertEqual(response.status_code, 200)

    def test_about_logo_resolves(self):
        response = self.client.get(reverse('core:about_logo'))
        self.assertEqual(response.status_code, 200)

    def test_team_resolves(self):
        response = self.client.get(reverse('team:team_list'))
        self.assertEqual(response.status_code, 200)

    def test_events_resolves(self):
        response = self.client.get(reverse('events:event_list'))
        self.assertEqual(response.status_code, 200)

    def test_gallery_resolves(self):
        response = self.client.get(reverse('gallery:gallery_list'))
        self.assertEqual(response.status_code, 200)

    def test_contact_resolves(self):
        response = self.client.get(reverse('contact:contact_page'))
        self.assertEqual(response.status_code, 200)

    def test_admin_login_resolves(self):
        response = self.client.get(reverse('custom_admin:login'))
        self.assertEqual(response.status_code, 200)

