document.addEventListener('DOMContentLoaded', () => {
    /* --- Navbar Scroll Effect --- */
    const navbar = document.querySelector('.navbar-premium');
    let scrollTicking = false;

    const handleScroll = () => {
        if (!navbar) return;
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        scrollTicking = false;
    };

    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            window.requestAnimationFrame(handleScroll);
            scrollTicking = true;
        }
    }, { passive: true });
    handleScroll(); // Initial check

    /* --- Scroll Reveal Animation (IntersectionObserver) --- */
    const revealElements = document.querySelectorAll('.reveal');

    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            rootMargin: '0px 0px 80px 0px',
            threshold: 0.01
        });

        revealElements.forEach(el => revealObserver.observe(el));
    } else {
        revealElements.forEach(el => el.classList.add('active'));
    }
    
    /* --- Premium Hero Carousel --- */
    const slides = document.querySelectorAll('.hero-slide');
    const dots = document.querySelectorAll('.slider-dot');
    const prevBtn = document.querySelector('.slider-prev');
    const nextBtn = document.querySelector('.slider-next');
    const heroSection = document.querySelector('.hero-section');
    
    if (slides.length > 0) {
        let currentSlide = 0;
        const totalSlides = slides.length;
        let slideInterval;
        const intervalTime = 3000;
        
        const loadSlideBg = (slide) => {
            if (!slide) return;
            const bg = slide.querySelector('.hero-slide-bg[data-bg]');
            if (bg) {
                bg.style.backgroundImage = `url('${bg.dataset.bg}')`;
                bg.removeAttribute('data-bg');
            }
        };

        const goToSlide = (index) => {
            // Remove active classes
            slides.forEach(slide => slide.classList.remove('active'));
            dots.forEach(dot => dot.classList.remove('active'));
            
            // Handle loop
            if (index < 0) index = totalSlides - 1;
            if (index >= totalSlides) index = 0;
            
            // Load current & preload next slide background lazily
            loadSlideBg(slides[index]);
            loadSlideBg(slides[(index + 1) % totalSlides]);

            // Set new active class
            slides[index].classList.add('active');
            if (dots[index]) dots[index].classList.add('active');
            
            currentSlide = index;
        };
        
        const nextSlide = () => goToSlide(currentSlide + 1);
        const prevSlide = () => goToSlide(currentSlide - 1);
        
        // Auto-play
        const startAutoPlay = () => {
            clearInterval(slideInterval); // Prevent multiple overlapping intervals
            slideInterval = setInterval(nextSlide, intervalTime);
        };
        
        const stopAutoPlay = () => {
            clearInterval(slideInterval);
        };
        
        // Event Listeners
        if(nextBtn) nextBtn.addEventListener('click', () => { nextSlide(); startAutoPlay(); });
        if(prevBtn) prevBtn.addEventListener('click', () => { prevSlide(); startAutoPlay(); });
        
        dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                goToSlide(index);
                startAutoPlay();
            });
        });
        
        // Removed 'Pause on hover' so the animation never stops unexpectedly in between
        
        // Init
        goToSlide(0);
        startAutoPlay();
    }

    /* --- Gallery Lightbox --- */
    const galleryItems = document.querySelectorAll('.gallery-item img');
    if (galleryItems.length > 0) {
        // Create lightbox elements
        const lightbox = document.createElement('div');
        lightbox.className = 'lightbox-overlay';
        lightbox.style.display = 'none';
        
        const lightboxImg = document.createElement('img');
        lightboxImg.className = 'lightbox-img';
        
        const lightboxClose = document.createElement('button');
        lightboxClose.innerHTML = '<i class="fa-solid fa-xmark"></i>';
        lightboxClose.className = 'lightbox-close';
        
        lightbox.appendChild(lightboxImg);
        lightbox.appendChild(lightboxClose);
        document.body.appendChild(lightbox);
        
        // Add styles dynamically for lightbox
        const style = document.createElement('style');
        style.innerHTML = `
            .lightbox-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; padding: 16px; background: rgba(0,0,0,0.92); z-index: 2000; display: flex; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.3s; }
            .lightbox-overlay.active { opacity: 1; }
            .lightbox-img { max-width: 94%; max-height: 85vh; object-fit: contain; border-radius: 8px; box-shadow: 0 10px 30px rgba(0,0,0,0.5); transform: scale(0.95); transition: transform 0.3s; }
            .lightbox-overlay.active .lightbox-img { transform: scale(1); }
            .lightbox-close { position: absolute; top: 15px; right: 15px; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; background: rgba(255,255,255,0.12); border-radius: 50%; border: none; color: white; font-size: 1.5rem; cursor: pointer; z-index: 2010; transition: color 0.2s, background 0.2s; }
            .lightbox-close:hover { color: var(--color-red); background: rgba(255,255,255,0.2); }
        `;
        document.head.appendChild(style);
        
        // Open lightbox
        galleryItems.forEach(img => {
            img.style.cursor = 'pointer';
            img.addEventListener('click', () => {
                lightboxImg.src = img.src;
                lightbox.style.display = 'flex';
                // Trigger reflow
                void lightbox.offsetWidth;
                lightbox.classList.add('active');
            });
        });
        
        // Close lightbox
        const closeLightbox = () => {
            lightbox.classList.remove('active');
            setTimeout(() => { lightbox.style.display = 'none'; }, 300);
        };
        
        lightboxClose.addEventListener('click', closeLightbox);
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && lightbox.classList.contains('active')) closeLightbox();
        });
    }

    /* --- Keep Full Body for Portrait/Person Images, Keep Cover for Group/Landscape Images --- */
    const applyPortraitFit = (img, containerClass, portraitClass) => {
        const container = img.closest('.' + containerClass);
        if (!container) return;
        const update = () => {
            if (img.naturalHeight > img.naturalWidth) {
                container.style.setProperty('--portrait-bg', `url("${img.currentSrc || img.src}")`);
                container.classList.add(portraitClass);
            } else {
                container.style.removeProperty('--portrait-bg');
                container.classList.remove(portraitClass);
            }
        };
        if (img.complete && img.naturalWidth > 0) {
            update();
        } else {
            img.addEventListener('load', update, { once: true });
        }
    };

    document.querySelectorAll('.gallery-item img').forEach(img => {
        applyPortraitFit(img, 'gallery-item', 'gallery-item--portrait');
    });

    document.querySelectorAll('.blog-img-wrapper img').forEach(img => {
        applyPortraitFit(img, 'blog-img-wrapper', 'is-portrait');
    });
});
