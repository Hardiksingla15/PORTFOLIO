// ========================================
// PORTFOLIO WEBSITE - JAVASCRIPT
// ========================================

// === Active Nav Link Highlighting ===
function setActiveNavLink() {
  const currentPath = window.location.pathname;
  const currentFile = currentPath.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.nav-link');
  
  navLinks.forEach(link => {
    link.classList.remove('active');
    
    try {
      const linkUrl = new URL(link.href);
      const linkFile = linkUrl.pathname.split('/').pop() || 'index.html';
      
      // Check if current file matches link file
      if (currentFile === linkFile || 
          (currentFile === '' && linkFile === 'index.html') ||
          (currentFile === 'index.html' && linkFile === 'index.html')) {
        link.classList.add('active');
      }
    } catch (e) {
      // Handle relative URLs
      const linkHref = link.getAttribute('href');
      if (linkHref) {
        const linkFile = linkHref.split('/').pop() || 'index.html';
        if (currentFile === linkFile || 
            (currentFile === '' && linkFile === 'index.html') ||
            (currentFile === 'index.html' && linkFile === 'index.html')) {
          link.classList.add('active');
        }
      }
    }
  });
}

// === Intersection Observer for Scroll Animations ===
function initScrollAnimations() {
  const reveals = document.querySelectorAll('.reveal');
  
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -30px 0px'
  };
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        entry.target.classList.add('reveal-visible');
      }
    });
  }, observerOptions);
  
  reveals.forEach(reveal => {
    observer.observe(reveal);
  });
  
  // Force check on load for small screens
  if (window.innerWidth <= 768) {
    setTimeout(() => {
      reveals.forEach(reveal => {
        const rect = reveal.getBoundingClientRect();
        const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
        if (isVisible) {
          reveal.classList.add('in-view');
          reveal.classList.add('reveal-visible');
        }
      });
    }, 100);
  }
}

// === Mobile Menu Toggle ===
function initMobileMenu() {
  const menuToggle = document.querySelector('.menu-toggle') || document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      const active = navLinks.classList.toggle('active');
      menuToggle.classList.toggle('active');
      menuToggle.setAttribute('aria-expanded', String(open || active));
    });
    
    const links = navLinks.querySelectorAll('.nav-link');
    links.forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navLinks.classList.remove('active');
        menuToggle.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }
}

// === Smooth Scrolling for Anchor Links ===
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href !== '#' && href.length > 1) {
        e.preventDefault();
        const targetId = href.substring(1);
        const targetElement = document.getElementById(targetId);
        
        if (targetElement) {
          const offset = 80; // Account for sticky navbar
          const targetPosition = targetElement.offsetTop - offset;
          
          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });
          
          // Update URL without jumping
          if (history.pushState) {
            history.pushState(null, null, href);
          }
        }
      }
    });
  });
}

// === Contact Form Validation and JSON Storage ===
function initContactForm() {
  const contactForm = document.querySelector('.contact-form form');
  
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const nameInput = contactForm.querySelector('input[name="name"]');
      const emailInput = contactForm.querySelector('input[name="email"]');
      const messageInput = contactForm.querySelector('textarea[name="message"]');
      
      let isValid = true;
      
      // Reset previous error styles
      [nameInput, emailInput, messageInput].forEach(input => {
        if (input) {
          input.style.borderColor = '';
        }
      });
      
      // Validate name
      if (!nameInput || nameInput.value.trim() === '') {
        isValid = false;
        if (nameInput) {
          nameInput.style.borderColor = '#ff4444';
          nameInput.focus();
        }
      }
      
      // Validate email
      if (!emailInput || !emailInput.value.includes('@') || emailInput.value.trim() === '') {
        isValid = false;
        if (emailInput) {
          emailInput.style.borderColor = '#ff4444';
          if (isValid || !nameInput || nameInput.value.trim() !== '') {
            emailInput.focus();
          }
        }
      }
      
      // Validate message
      if (!messageInput || messageInput.value.trim() === '') {
        isValid = false;
        if (messageInput) {
          messageInput.style.borderColor = '#ff4444';
          if (isValid || (!nameInput || nameInput.value.trim() !== '') && (!emailInput || emailInput.value.includes('@'))) {
            messageInput.focus();
          }
        }
      }
      
      if (isValid) {
        const messageData = {
          name: nameInput.value.trim(),
          email: emailInput.value.trim(),
          message: messageInput.value.trim(),
          timestamp: new Date().toISOString(),
          date: new Date().toLocaleString()
        };
        
        // Store message
        const stored = storeMessage(messageData);
        if (stored) {
          saveMessagesToJSON();
          
          // Show alert box
          alert('Message sent successfully! Your message has been saved.');
          
          showFormSuccess(contactForm);
          contactForm.reset();
        }
      } else {
        alert('Please fill in all fields correctly.');
      }
    });
  }
}

// === Store Message in localStorage and prepare JSON ===
function storeMessage(messageData) {
  try {
    // Get existing messages from localStorage
    let messages = [];
    const storedMessages = localStorage.getItem('portfolioMessages');
    
    if (storedMessages) {
      try {
        messages = JSON.parse(storedMessages);
        // Ensure it's an array
        if (!Array.isArray(messages)) {
          messages = [];
        }
      } catch (parseError) {
        console.error('Error parsing stored messages:', parseError);
        messages = [];
      }
    }
    
    // Add new message
    messages.push(messageData);
    
    // Store back to localStorage
    localStorage.setItem('portfolioMessages', JSON.stringify(messages));
    
    // Also update/create messages.json file structure
    updateMessagesJSON(messages);
    
    // Verify storage
    const verify = localStorage.getItem('portfolioMessages');
    if (verify) {
      console.log('Message stored successfully. Total messages:', messages.length);
      return true;
    } else {
      console.error('Failed to verify message storage');
      return false;
    }
  } catch (error) {
    console.error('Error storing message:', error);
    alert('Error saving message. Please try again.');
    return false;
  }
}

// === Update/Create messages.json file structure ===
function updateMessagesJSON(messages) {
  try {
    // Create JSON structure and store in localStorage for easy export
    const jsonData = {
      messages: messages,
      total: messages.length,
      lastUpdated: new Date().toISOString()
    };
    
    // Store the JSON structure in localStorage for easy export
    localStorage.setItem('messagesJSON', JSON.stringify(jsonData, null, 2));
    
    console.log(`Message stored. Total messages: ${messages.length}`);
  } catch (error) {
    console.error('Error updating messages JSON:', error);
  }
}

// === Save messages to JSON automatically ===
function saveMessagesToJSON() {
  try {
    const stored = localStorage.getItem('portfolioMessages');
    const messages = stored ? JSON.parse(stored) : [];
    const jsonData = {
      messages: messages,
      total: messages.length,
      lastUpdated: new Date().toISOString()
    };
    
    // Store JSON structure in localStorage for easy access
    localStorage.setItem('messagesJSON', JSON.stringify(jsonData, null, 2));
    
    // Also store in a format that can be easily retrieved
    localStorage.setItem('portfolioMessagesJSON', JSON.stringify(jsonData));
    
    console.log('Messages saved to JSON automatically. Total messages:', messages.length);
  } catch (err) {
    console.error('Error saving messages to JSON', err);
  }
}

 

// === Image Lightbox Functionality ===
function initLightbox() {
  const portfolioImages = document.querySelectorAll('.portfolio-image img');
  if (portfolioImages.length === 0) return;

  const lightbox = document.createElement('div');
  lightbox.className = 'lightbox';
  lightbox.innerHTML = `
    <div class="lightbox-close">&times;</div>
    <button class="lightbox-nav lightbox-prev">&#8249;</button>
    <button class="lightbox-nav lightbox-next">&#8250;</button>
    <div class="lightbox-content">
      <img src="" alt="">
      <div class="lightbox-counter"></div>
    </div>
  `;
  document.body.appendChild(lightbox);

  let currentIndex = 0;
  let allImages = [];

  portfolioImages.forEach((img, index) => {
    allImages.push({
      src: img.src,
      alt: img.alt
    });
    
    img.parentElement.addEventListener('click', () => {
      currentIndex = index;
      openLightbox();
    });
  });

  function openLightbox() {
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
    updateLightboxImage();
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  function updateLightboxImage() {
    const img = lightbox.querySelector('.lightbox-content img');
    const counter = lightbox.querySelector('.lightbox-counter');
    if (img && counter && allImages[currentIndex]) {
      img.src = allImages[currentIndex].src;
      img.alt = allImages[currentIndex].alt;
      counter.textContent = `${currentIndex + 1} / ${allImages.length}`;
    }
  }

  function nextImage() {
    currentIndex = (currentIndex + 1) % allImages.length;
    updateLightboxImage();
  }

  function prevImage() {
    currentIndex = (currentIndex - 1 + allImages.length) % allImages.length;
    updateLightboxImage();
  }

  // Event listeners
  const closeBtn = lightbox.querySelector('.lightbox-close');
  const nextBtn = lightbox.querySelector('.lightbox-next');
  const prevBtn = lightbox.querySelector('.lightbox-prev');

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (nextBtn) nextBtn.addEventListener('click', nextImage);
  if (prevBtn) prevBtn.addEventListener('click', prevImage);

  // Close on background click
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (lightbox.classList.contains('active')) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') nextImage();
      if (e.key === 'ArrowLeft') prevImage();
    }
  });
}

// === Back to Top Button ===
function initBackToTop() {
  const backToTopBtn = document.createElement('button');
  backToTopBtn.className = 'back-to-top';
  backToTopBtn.innerHTML = '↑';
  backToTopBtn.setAttribute('aria-label', 'Back to top');
  document.body.appendChild(backToTopBtn);

  window.addEventListener('scroll', () => {
    if (window.pageYOffset > 300) {
      backToTopBtn.classList.add('visible');
    } else {
      backToTopBtn.classList.remove('visible');
    }
  });

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

// === Copy to Clipboard ===
function initCopyToClipboard() {
  const copyButtons = document.querySelectorAll('[data-copy]');
  
  copyButtons.forEach(btn => {
    btn.addEventListener('click', async () => {
      const textToCopy = btn.getAttribute('data-copy');
      
      try {
        await navigator.clipboard.writeText(textToCopy);
        
        // Show feedback
        const originalText = btn.textContent;
        btn.textContent = '✓ Copied!';
        btn.classList.add('copied');
        
        setTimeout(() => {
          btn.textContent = originalText;
          btn.classList.remove('copied');
        }, 2000);
      } catch (err) {
        console.error('Failed to copy:', err);
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = textToCopy;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.select();
        try {
          document.execCommand('copy');
          btn.textContent = '✓ Copied!';
          btn.classList.add('copied');
          setTimeout(() => {
            btn.textContent = originalText;
            btn.classList.remove('copied');
          }, 2000);
        } catch (err2) {
          alert('Failed to copy. Please copy manually: ' + textToCopy);
        }
        document.body.removeChild(textArea);
      }
    });
  });
}

// === Enhanced Form Success Feedback ===
function showFormSuccess(form) {
  // Remove existing success message
  const existingSuccess = form.querySelector('.form-success');
  if (existingSuccess) {
    existingSuccess.remove();
  }

  const successDiv = document.createElement('div');
  successDiv.className = 'form-success show';
  successDiv.innerHTML = `
    <span class="form-success-icon">✓</span>
    <h3>Message Sent Successfully!</h3>
    <p>Your message has been saved. I'll get back to you soon.</p>
  `;
  
  form.appendChild(successDiv);
  
  // Scroll to success message
  setTimeout(() => {
    successDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, 100);
  
  // Hide after 5 seconds
  setTimeout(() => {
    successDiv.classList.remove('show');
    setTimeout(() => successDiv.remove(), 300);
  }, 5000);
}

// === Page Transition ===
function initPageTransitions() {
  // Add transition on page load
  window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    setTimeout(() => {
      document.body.style.transition = 'opacity 0.3s ease';
      document.body.style.opacity = '1';
    }, 10);
  });

  // Smooth transitions on navigation
  document.querySelectorAll('a[href^="index.html"], a[href^="portfolio.html"], a[href^="contact.html"], a[href="/"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && !href.startsWith('#')) {
        const currentPath = window.location.pathname;
        const linkPath = new URL(link.href, window.location.href).pathname;
        
        // Only add transition if navigating to different page
        if (currentPath !== linkPath && currentPath !== '/') {
          document.body.style.opacity = '0.7';
          document.body.style.transition = 'opacity 0.2s ease';
        }
      }
    });
  });
}

// === Animated Number Counter ===
function initAnimatedCounter() {
  const counterElement = document.querySelector('.counter-number');
  if (!counterElement) return;
  
  const target = parseInt(counterElement.getAttribute('data-target')) || 100;
  const duration = 2000; // 2 seconds
  const increment = target / (duration / 16); // 60fps
  let current = 0;
  
  const updateCounter = () => {
    current += increment;
    if (current < target) {
      counterElement.textContent = Math.floor(current) + '+';
      requestAnimationFrame(updateCounter);
    } else {
      counterElement.textContent = target + '+';
    }
  };
  
  // Start animation when element is in view
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && current === 0) {
        updateCounter();
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  
  observer.observe(counterElement);
}

// === Initialize Everything on DOM Load ===
document.addEventListener('DOMContentLoaded', () => {
  setActiveNavLink();
  initScrollAnimations();
  initMobileMenu();
  initSmoothScroll();
  initContactForm();
  initLightbox();
  initBackToTop();
  initCopyToClipboard();
  initPageTransitions();
  initAnimatedCounter();
  
  // Add reveal class to elements that should animate on scroll
  const elementsToReveal = document.querySelectorAll('.work-card, .about-card, .contact-form, .portfolio-section, .portfolio-image');
  elementsToReveal.forEach(el => {
    if (!el.classList.contains('reveal')) {
      el.classList.add('reveal');
    }
  });
  
  // On small screens, ensure all visible elements are revealed immediately
  if (window.innerWidth <= 768) {
    const allReveals = document.querySelectorAll('.reveal');
    allReveals.forEach(reveal => {
      const rect = reveal.getBoundingClientRect();
      if (rect.top < window.innerHeight + 200) {
        reveal.classList.add('in-view');
      }
    });
    
    // Also check on scroll for small screens
    window.addEventListener('scroll', () => {
      allReveals.forEach(reveal => {
        if (!reveal.classList.contains('in-view')) {
          const rect = reveal.getBoundingClientRect();
          if (rect.top < window.innerHeight + 100) {
            reveal.classList.add('in-view');
          }
        }
      });
    }, { passive: true });
  }
});

// === Handle Page Load for Portfolio Anchors ===
window.addEventListener('load', () => {
  const hash = window.location.hash;
  if (hash) {
    setTimeout(() => {
      const targetElement = document.querySelector(hash);
      if (targetElement) {
        const offset = 80;
        const targetPosition = targetElement.offsetTop - offset;
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    }, 500);
  }
});
