from django.db import models

class GalleryItem(models.Model):
    CATEGORY_CHOICES = [
        ('ASTROPHOTOGRAPHY', 'Astrophotography'),
        ('CLUB_IMAGES', 'Club Activities & Events'),
    ]

    title = models.CharField(max_length=200)
    description = models.TextField(blank=True, null=True)
    image = models.ImageField(upload_to='gallery/')
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, default='ASTROPHOTOGRAPHY')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} ({self.get_category_display()})"

    class Meta:
        ordering = ['-created_at']
