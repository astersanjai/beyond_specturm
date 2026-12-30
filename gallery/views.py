from django.views.generic import ListView
from .models import GalleryItem

class GalleryListView(ListView):
    model = GalleryItem
    template_name = 'gallery/gallery_list.html'
    context_object_name = 'gallery_items'

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['astrophotography'] = GalleryItem.objects.filter(category='ASTROPHOTOGRAPHY')
        context['club_images'] = GalleryItem.objects.filter(category='CLUB_IMAGES')
        return context
