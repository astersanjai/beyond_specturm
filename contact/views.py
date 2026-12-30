from django.shortcuts import render, redirect
from django.views import View
from django.http import JsonResponse
from .models import ContactInfo
from .forms import ContactForm

class ContactView(View):
    template_name = 'contact/contact.html'

    def get(self, request, *args, **kwargs):
        contact_info = ContactInfo.objects.first()
        form = ContactForm()
        return render(request, self.template_name, {
            'contact_info': contact_info,
            'form': form
        })

    def post(self, request, *args, **kwargs):
        form = ContactForm(request.POST)
        is_ajax = request.headers.get('x-requested-with') == 'XMLHttpRequest' or request.content_type == 'application/json'

        if form.is_valid():
            form.save()
            if is_ajax:
                return JsonResponse({
                    'success': True,
                    'message': 'Your message has been received! The cosmic frequencies are aligned.'
                })
            return redirect('contact:contact_page')
        else:
            if is_ajax:
                return JsonResponse({
                    'success': False,
                    'errors': form.errors.get_json_data()
                }, status=400)
            
            contact_info = ContactInfo.objects.first()
            return render(request, self.template_name, {
                'contact_info': contact_info,
                'form': form
            })
