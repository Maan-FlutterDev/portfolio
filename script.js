// Flutter Developer Portfolio JavaScript

// Store EmailJS initialization status
let emailjsInitialized = false;

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all functionality
    initProgressBar();
    initSmoothScrolling();
    initScrollAnimations();
    initMobileMenu();
    initNavbarEffect();
    initImageGallery();

    // Initialize EmailJS and then contact form
    initEmailJS().then(() => {
        initContactForm();
    }).catch(error => {
        console.error('EmailJS initialization failed:', error);
        showNotification('Email service is temporarily unavailable. Please try again later.', 'error');
        // Still initialize contact form but with a fallback
        initContactForm();
    });
});

// Initialize EmailJS
function initEmailJS() {
    console.log('Initializing EmailJS with key:', EMAILJS_CONFIG.PUBLIC_KEY);
    return new Promise((resolve, reject) => {
        if (typeof emailjs === 'undefined') {
            reject(new Error('EmailJS library not loaded'));
            return;
        }
        
        if (!EMAILJS_CONFIG || !EMAILJS_CONFIG.PUBLIC_KEY) {
            reject(new Error('EmailJS configuration not found'));
            return;
        }
        
        try {
            emailjs.init(EMAILJS_CONFIG.PUBLIC_KEY);
            emailjsInitialized = true;
            console.log('EmailJS initialized successfully');
            resolve();
        } catch (error) {
            reject(error);
        }
    });
}

// Contact Form Functionality
function initContactForm() {
    console.log('Initializing contact form...');
    const contactForm = document.querySelector('.contact-form');
    console.log('Form element:', contactForm);
    
    if (contactForm) {
        console.log('Contact form found');
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            console.log("Form submitted");
            
            // Get form data
            const formData = new FormData(this);
            const name = formData.get('name');
            const email = formData.get('email');
            const message = formData.get('message');
            const timestamp = new Date().toLocaleString();
            
            // Validate form
            if (!validateForm(name, email, message)) {
                return;
            }
            
            // Show loading state
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;
            submitBtn.classList.add('loading');
            
            // If EmailJS is initialized, use it. Otherwise, show error.
            if (emailjsInitialized) {
                // Send email using EmailJS
                emailjs.send(
                    EMAILJS_CONFIG.SERVICE_ID,
                    EMAILJS_CONFIG.TEMPLATE_ID,
                    {
                        from_name: name,
                        from_email: email,
                        message: message,
                        timestamp: timestamp
                    }
                )
                .then(() => {
                    showNotification('Thank you! Your message has been sent successfully.', 'success');
                    this.reset();
                    
                    // Reset button
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                    submitBtn.classList.remove('loading');
                })
                .catch((error) => {
                    console.error('Email sending failed:', error);
                    showNotification('Sorry, there was an error sending your message. Please try again.', 'error');
                    
                    // Reset button
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                    submitBtn.classList.remove('loading');
                });
            } else {
                // EmailJS not available
                showNotification('Email service is temporarily unavailable. Please try again later.', 'error');
                
                // Reset button
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
                submitBtn.classList.remove('loading');
            }
        });
    }
}

// Progress Bar Functionality
function initProgressBar() {
    const progressBar = document.getElementById('progress-bar');
    
    function updateProgressBar() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = (scrollTop / docHeight) * 100;
        progressBar.style.width = progress + '%';
    }
    
    window.addEventListener('scroll', updateProgressBar);
    updateProgressBar(); // Initial call
}

// Smooth Scrolling for Navigation Links
function initSmoothScrolling() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                const offsetTop = targetElement.offsetTop - 80; // Account for fixed navbar
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
                
                // Close mobile menu if open
                const mobileMenu = document.getElementById('mobile-menu');
                if (!mobileMenu.classList.contains('hidden')) {
                    mobileMenu.classList.add('hidden');
                }
            }
        });
    });
}

// Scroll Animations
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);
    
    // Add fade-in animations to various elements
    const fadeElements = document.querySelectorAll('.about-text, .about-image');
    fadeElements.forEach((el, index) => {
        el.classList.add(index % 2 === 0 ? 'slide-in-left' : 'slide-in-right');
        observer.observe(el);
    });
    
    // Animate skill cards
    const skillCards = document.querySelectorAll('.skill-card');
    skillCards.forEach(card => {
        observer.observe(card);
    });
    
    // Animate project cards
    const projectCards = document.querySelectorAll('.project-card');
    projectCards.forEach(card => {
        observer.observe(card);
    });
    
    // Animate contact section
    const contactInfo = document.querySelector('.contact-info');
    const contactForm = document.querySelector('.contact-form');
    
    if (contactInfo) {
        observer.observe(contactInfo);
    }
    if (contactForm) {
        observer.observe(contactForm);
    }
}

// Mobile Menu Functionality
function initMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', function() {
            mobileMenu.classList.toggle('hidden');
            
            // Toggle hamburger icon
            const icon = this.querySelector('i');
            if (mobileMenu.classList.contains('hidden')) {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            } else {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            }
        });
        
        // Close mobile menu when clicking on a link
        const mobileLinks = mobileMenu.querySelectorAll('a');
        mobileLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.add('hidden');
                const icon = mobileMenuBtn.querySelector('i');
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            });
        });
        
        // Close mobile menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!mobileMenu.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                mobileMenu.classList.add('hidden');
                const icon = mobileMenuBtn.querySelector('i');
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    }
}



// Form Validation
function validateForm(name, email, message) {
    const errors = [];
    
    if (!name || name.trim().length < 2) {
        errors.push('Please enter a valid name (at least 2 characters).');
    }
    
    if (!email || !isValidEmail(email)) {
        errors.push('Please enter a valid email address.');
    }
    
    if (!message || message.trim().length < 10) {
        errors.push('Please enter a message (at least 10 characters).');
    }
    
    if (errors.length > 0) {
        showNotification(errors.join(' '), 'error');
        return false;
    }
    
    return true;
}

// Email Validation
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Notification System
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification fixed top-20 right-4 z-50 p-4 rounded-lg shadow-lg max-w-sm transform translate-x-full transition-transform duration-300`;
    
    // Set notification style based on type
    switch (type) {
        case 'success':
            notification.classList.add('bg-green-500', 'text-white');
            break;
        case 'error':
            notification.classList.add('bg-red-500', 'text-white');
            break;
        default:
            notification.classList.add('bg-blue-500', 'text-white');
    }
    
    notification.innerHTML = `
        <div class="flex items-center">
            <span class="flex-1">${message}</span>
            <button onclick="this.parentElement.parentElement.remove()" class="ml-4 text-white hover:text-gray-200">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.classList.remove('translate-x-full');
    }, 100);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.classList.add('translate-x-full');
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// Navbar Scroll Effect
function initNavbarEffect() {
    const navbar = document.getElementById('navbar');
    
    function handleNavbarScroll() {
        if (window.scrollY > 50) {
            navbar.classList.add('navbar-scrolled');
        } else {
            navbar.classList.remove('navbar-scrolled');
        }
    }
    
    window.addEventListener('scroll', handleNavbarScroll);
    handleNavbarScroll(); // Initial call
}

// Floating Icons Animation Enhancement
function enhanceFloatingIcons() {
    const floatingIcons = document.querySelectorAll('.floating-icon');
    
    floatingIcons.forEach((icon, index) => {
        icon.addEventListener('mouseenter', function() {
            this.style.animationPlayState = 'paused';
            this.style.transform = 'scale(1.2)';
        });
        
        icon.addEventListener('mouseleave', function() {
            this.style.animationPlayState = 'running';
            this.style.transform = 'scale(1)';
        });
        
        // Add random movement on load
        setTimeout(() => {
            const randomX = Math.random() * 20 - 10;
            const randomY = Math.random() * 20 - 10;
            icon.style.transform += ` translate(${randomX}px, ${randomY}px)`;
        }, index * 500);
    });
}

// Initialize enhanced animations after DOM load
window.addEventListener('load', function() {
    enhanceFloatingIcons();
    
    // Add typing effect to hero tagline
    const tagline = document.querySelector('#home p:first-of-type');
    if (tagline) {
        typeWriter(tagline, tagline.textContent, 50);
    }
});

// Typing Effect
function typeWriter(element, text, speed = 100) {
    let i = 0;
    element.textContent = '';
    
    function type() {
        if (i < text.length) {
            element.textContent += text.charAt(i);
            i++;
            setTimeout(type, speed);
        }
    }
    
    // Start typing after a delay
    setTimeout(type, 1000);
}

// Scroll to Top Functionality
function addScrollToTop() {
    const scrollToTopBtn = document.createElement('button');
    scrollToTopBtn.innerHTML = '<i class="fas fa-chevron-up"></i>';
    scrollToTopBtn.className = 'fixed bottom-6 right-6 bg-primary text-white w-12 h-12 rounded-full shadow-lg hover:bg-orange-600 transition-all duration-300 z-40 opacity-0 pointer-events-none';
    scrollToTopBtn.id = 'scroll-to-top';
    
    document.body.appendChild(scrollToTopBtn);
    
    // Show/hide based on scroll position
    window.addEventListener('scroll', function() {
        if (window.scrollY > 500) {
            scrollToTopBtn.classList.remove('opacity-0', 'pointer-events-none');
        } else {
            scrollToTopBtn.classList.add('opacity-0', 'pointer-events-none');
        }
    });
    
    // Scroll to top functionality
    scrollToTopBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// Initialize scroll to top button
window.addEventListener('load', addScrollToTop);

// Performance optimization: Throttle scroll events
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Apply throttling to scroll events
const throttledProgressUpdate = throttle(() => {
    const progressBar = document.getElementById('progress-bar');
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = (scrollTop / docHeight) * 100;
    progressBar.style.width = progress + '%';
}, 16); // ~60fps

window.addEventListener('scroll', throttledProgressUpdate);

// Image Gallery Functionality
function initImageGallery() {
    // Initialize gallery for each project that has one
    const projectIds = ['naba-news-project', 'resto-project','weather-project'];
    
    projectIds.forEach(projectId => {
        initSingleGallery(projectId);
    });
}

function initSingleGallery(projectId) {
    const galleryContainer = document.querySelector(`#${projectId} .image-gallery-container`);
    
    if (!galleryContainer) return;
    
    const images = galleryContainer.querySelectorAll('.gallery-image');
    const dots = galleryContainer.querySelectorAll('.dot');
    let currentIndex = 0;
    let autoSlideInterval = null;
    let isHovering = false;
    
    // Function to show image at specific index
    function showImage(index) {
        // Hide all images
        images.forEach(img => {
            img.classList.remove('active', 'slide-next');
        });
        
        // Hide all dots
        dots.forEach(dot => {
            dot.classList.remove('active');
        });
        
        // Show current image with animation
        images[index].classList.add('active', 'slide-next');
        dots[index].classList.add('active');
        
        currentIndex = index;
    }
    
    // Function to go to next image
    function nextImage() {
        const nextIndex = (currentIndex + 1) % images.length;
        showImage(nextIndex);
    }
    
    // Function to start auto-sliding
    function startAutoSlide() {
        if (autoSlideInterval) clearInterval(autoSlideInterval);
        
        autoSlideInterval = setInterval(() => {
            if (isHovering) {
                nextImage();
            }
        }, 1500); // Change image every 1.5 seconds while hovering
    }
    
    // Function to stop auto-sliding
    function stopAutoSlide() {
        if (autoSlideInterval) {
            clearInterval(autoSlideInterval);
            autoSlideInterval = null;
        }
    }
    
    // Add click functionality to dots
    dots.forEach((dot, index) => {
        dot.addEventListener('click', (e) => {
            e.stopPropagation();
            showImage(index);
        });
    });
    
    // Add hover functionality to the entire project card
    const projectCard = document.getElementById(projectId);
    
    if (projectCard) {
        projectCard.addEventListener('mouseenter', () => {
            isHovering = true;
            galleryContainer.classList.add('auto-cycling');
            startAutoSlide();
        });
        
        projectCard.addEventListener('mouseleave', () => {
            isHovering = false;
            galleryContainer.classList.remove('auto-cycling');
            stopAutoSlide();
        });
    }
    
    // Initialize first image
    showImage(0);
    
    // Add touch/swipe support for mobile devices
    let touchStartX = 0;
    let touchEndX = 0;
    
    galleryContainer.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    });
    
    galleryContainer.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    });
    
    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;
        
        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                // Swipe left - next image
                nextImage();
            } else {
                // Swipe right - previous image
                const prevIndex = currentIndex === 0 ? images.length - 1 : currentIndex - 1;
                showImage(prevIndex);
            }
        }
    }
}
