// Splash Screen
document.addEventListener('DOMContentLoaded', function() {
    // Show welcome message with speech synthesis
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance('Bem-vindo à Plataforma Kuluxa');
        utterance.lang = 'pt-BR';
        utterance.rate = 0.9;
        window.speechSynthesis.speak(utterance);
    }
    
    // Hide splash screen after 3 seconds and show overlay card
    setTimeout(function() {
        document.getElementById('splashScreen').style.display = 'none';
        // Show overlay card after splash screen
        setTimeout(function() {
            document.getElementById('overlayCard').style.display = 'flex';
        }, 500);
    }, 3000);
});

// Overlay card functions
function closeOverlay() {
    document.getElementById('overlayCard').style.display = 'none';
}

// Modal functions
function openModal(modalId) {
    document.getElementById(modalId).style.display = 'flex';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
    
    // Close overlay when clicking outside
    const overlay = document.getElementById('overlayCard');
    if (event.target === overlay) {
        overlay.style.display = 'none';
    }
}

// Counter animation
function animateCounter(elementId, targetValue, duration = 2000) {
    const element = document.getElementById(elementId);
    let start = 0;
    const increment = targetValue / (duration / 16);
    
    const timer = setInterval(() => {
        start += increment;
        if (start >= targetValue) {
            element.textContent = targetValue + "%";
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(start) + "%";
        }
    }, 16);
}

// Scroll animations
function checkVisibility() {
    const elements = document.querySelectorAll('.fade-in');
    elements.forEach(element => {
        const position = element.getBoundingClientRect();
        if (position.top < window.innerHeight - 100) {
            element.classList.add('visible');
        }
    });
}

// Initialize animations when page loads
window.addEventListener('load', function() {
    // Animate counters when they become visible
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter('counter1', 30);
                animateCounter('counter2', 20);
                animateCounter('counter3', 40);
                animateCounter('counter4', 30);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    const impactSection = document.getElementById('impacto');
    if (impactSection) {
        observer.observe(impactSection);
    }

    // Check for fade-in elements on scroll
    window.addEventListener('scroll', checkVisibility);
    checkVisibility(); // Check on initial load
});

// GSAP animations
gsap.registerPlugin(ScrollTrigger);

// Animate hero section
gsap.from('.hero-bg h1', {
    duration: 1,
    y: 50,
    opacity: 0,
    ease: "power3.out"
});

gsap.from('.hero-bg p', {
    duration: 1,
    y: 30,
    opacity: 0,
    delay: 0.3,
    ease: "power3.out"
});

gsap.from('.hero-bg button', {
    duration: 1,
    y: 30,
    opacity: 0,
    delay: 0.6,
    stagger: 0.2,
    ease: "power3.out"
});

// Animate problem cards on scroll
gsap.from('.problem-card', {
    scrollTrigger: {
        trigger: '#problemas',
        start: 'top 80%',
        end: 'bottom 20%',
        toggleActions: 'play none none reverse'
    },
    duration: 0.8,
    y: 50,
    opacity: 0,
    stagger: 0.2,
    ease: "power3.out"
});

// Animate timeline items
gsap.from('.timeline-item', {
    scrollTrigger: {
        trigger: '#futuro',
        start: 'top 70%',
        end: 'bottom 20%',
        toggleActions: 'play none none reverse'
    },
    duration: 0.8,
    x: -50,
    opacity: 0,
    stagger: 0.3,
    ease: "power3.out"
});

// Animate the satellite icon in the funcionamento section
gsap.from('.rotate-3d', {
    scrollTrigger: {
        trigger: '#funcionamento',
        start: 'top 70%',
        end: 'bottom 20%',
        toggleActions: 'play none none reverse'
    },
    duration: 1.5,
    rotationY: 360,
    ease: "power2.out"
});