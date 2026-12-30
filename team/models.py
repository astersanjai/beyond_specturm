from django.db import models

class TeamMember(models.Model):
    name = models.CharField(max_length=150)
    role = models.CharField(max_length=150)
    bio = models.TextField()
    photo = models.ImageField(upload_to='team/', blank=True, null=True)
    social_linkedin = models.URLField(max_length=300, blank=True, null=True)
    social_instagram = models.URLField(max_length=300, blank=True, null=True)
    social_email = models.EmailField(blank=True, null=True)
    social_twitter = models.URLField(max_length=300, blank=True, null=True, help_text="Twitter/X profile URL")
    social_github = models.URLField(max_length=300, blank=True, null=True, help_text="GitHub profile URL")
    social_facebook = models.URLField(max_length=300, blank=True, null=True, help_text="Facebook profile URL")
    social_youtube = models.URLField(max_length=300, blank=True, null=True, help_text="YouTube channel URL")
    is_core = models.BooleanField(default=True, help_text="True for Core Committee, False for Honorable Members")
    order = models.IntegerField(default=0, help_text="Order in which the member is listed")

    def __str__(self):
        return f"{self.name} - {self.role}"

    class Meta:
        ordering = ['order', 'name']
