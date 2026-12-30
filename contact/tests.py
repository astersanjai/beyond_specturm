from django.test import TestCase
from django.urls import reverse


class OfficialSocialLinksTests(TestCase):
    def test_official_social_links_render_on_home_and_contact_pages(self):
        expected_links = (
            'https://www.linkedin.com/company/beyond-specturm-astronomy-astrophysics-club',
            'https://www.instagram.com/beyondspectrum._?utm_source=ig_web_button_share_sheet&amp;gwpx=ZDNlZDc0MzIxNw==',
            'https://www.youtube.com/@BeyondSpectrumAstrophysicsClub',
            'https://whatsapp.com/channel/0029VbDRiko11ulRZSFkEi0i',
        )

        for url in (reverse('core:home'), reverse('contact:contact_page')):
            response = self.client.get(url)
            self.assertEqual(response.status_code, 200)
            for social_link in expected_links:
                with self.subTest(page=url, social_link=social_link):
                    self.assertContains(response, social_link)

    def test_logo_story_has_no_cinematic_experience_button(self):
        response = self.client.get(reverse('core:about_logo'))

        self.assertEqual(response.status_code, 200)
        self.assertNotContains(response, 'View The Cinematic Experience')
