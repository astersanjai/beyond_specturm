from django.db import models

class ContactMessage(models.Model):
    name = models.CharField(max_length=150)
    email = models.EmailField()
    subject = models.CharField(max_length=200)
    message = models.TextField()
    submitted_at = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)

    def __str__(self):
        return f"Message from {self.name} - {self.subject}"

    class Meta:
        ordering = ['-submitted_at']


class ContactInfo(models.Model):
    email = models.EmailField(help_text="Primary public contact email")
    linkedin_url = models.URLField(max_length=300, blank=True, null=True, help_text="Club LinkedIn link")
    instagram_url = models.URLField(max_length=300, blank=True, null=True, help_text="Club Instagram link")
    youtube_url = models.URLField(max_length=300, blank=True, null=True, help_text="Club YouTube link")
    whatsapp_url = models.URLField(max_length=300, blank=True, null=True, help_text="WhatsApp community link")

    def save(self, *args, **kwargs):
        # Enforce singleton pattern
        if not self.pk and ContactInfo.objects.exists():
            # If a record already exists, update it instead of creating a new one
            self.pk = ContactInfo.objects.first().pk
        super().save(*args, **kwargs)

    def __str__(self):
        return "Club Contact Details & Social Links"

    class Meta:
        verbose_name = "Contact Info"
        verbose_name_plural = "Contact Info"
