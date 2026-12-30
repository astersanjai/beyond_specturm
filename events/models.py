from django.db import models
from django.utils.text import slugify

class Event(models.Model):
    MODE_CHOICES = [
        ('ONLINE', 'Online'),
        ('IN_PERSON', 'In-Person'),
    ]

    title = models.CharField(max_length=200)
    slug = models.SlugField(unique=True, blank=True)
    description = models.TextField()
    poster = models.ImageField(upload_to='events/', blank=True, null=True)
    event_date = models.DateField()
    event_time = models.TimeField()
    venue = models.CharField(max_length=250)
    mode = models.CharField(max_length=20, choices=MODE_CHOICES, default='IN_PERSON')
    price = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    registration_link = models.URLField(max_length=500, blank=True, null=True)
    is_upcoming = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title

    class Meta:
        ordering = ['-event_date']
