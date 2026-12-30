// General Main Interactivity & Premium Scroll Animations for Beyond Spectrum

document.addEventListener('DOMContentLoaded', () => {
    // 1. Navbar Scroll Effect
    const navbar = document.querySelector('.cosmic-navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    // 2. GSAP ScrollTrigger Reveals (if GSAP is loaded)
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        // Fade Up Reveal for Cosmic Cards
        const cards = gsap.utils.toArray('.cosmic-card');
        cards.forEach((card) => {
            if (card.closest('#logo-story-section')) return;

            gsap.from(card, {
                scrollTrigger: {
                    trigger: card,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                },
                y: 50,
                opacity: 0,
                duration: 0.8,
                ease: 'power3.out'
            });
        });

        // Slide/Fade for Vision/Mission Cards & Images
        const vmCards = gsap.utils.toArray('.vision-mission-card');
        vmCards.forEach((vmCard) => {
            gsap.from(vmCard, {
                scrollTrigger: {
                    trigger: vmCard,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                },
                x: -60,
                opacity: 0,
                duration: 1,
                ease: 'power3.out'
            });
        });

        const vmImages = gsap.utils.toArray('.vision-mission-img');
        vmImages.forEach((img) => {
            gsap.from(img, {
                scrollTrigger: {
                    trigger: img,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                },
                x: 60,
                opacity: 0,
                duration: 1.2,
                ease: 'power3.out'
            });
        });

        // Custom Title Stagger / Blur-in
        const sectionHeaders = gsap.utils.toArray('section h2.h1');
        sectionHeaders.forEach((header) => {
            if (header.closest('#logo-story-section')) return;
            
            gsap.from(header, {
                scrollTrigger: {
                    trigger: header,
                    start: 'top 90%',
                    toggleActions: 'play none none reverse'
                },
                filter: 'blur(10px)',
                opacity: 0,
                y: 30,
                duration: 0.8,
                ease: 'power2.out'
            });
        });
    }
});
