/* ============================================
   AURUM RESORTS — Premium JavaScript
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

    // --- Preloader ---
    const preloader = document.getElementById('preloader');
    window.addEventListener('load', () => {
        setTimeout(() => preloader.classList.add('hidden'), 2200);
    });
    // Fallback
    setTimeout(() => preloader.classList.add('hidden'), 4000);

    // --- Navbar Scroll ---
    const navbar = document.getElementById('mainNav');
    const backToTop = document.getElementById('backToTop');
    const stickyBook = document.getElementById('stickyBookBtn');

    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;
        navbar.classList.toggle('scrolled', scrollY > 50);
        backToTop.classList.toggle('visible', scrollY > 500);
        stickyBook.classList.toggle('visible', scrollY > 600 && window.innerWidth < 992);
    });

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // --- Smooth Scroll for Nav Links ---
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const target = document.querySelector(link.getAttribute('href'));
            if (target) {
                e.preventDefault();
                const offset = 80;
                const top = target.getBoundingClientRect().top + window.scrollY - offset;
                window.scrollTo({ top, behavior: 'smooth' });

                // Close mobile menu
                const navCollapse = document.getElementById('navContent');
                const bsCollapse = bootstrap.Collapse.getInstance(navCollapse);
                if (bsCollapse) bsCollapse.hide();
            }
        });
    });

    // --- Active Nav Link on Scroll ---
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.navbar-nav .nav-link');

    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const top = section.offsetTop - 120;
            if (window.scrollY >= top) current = section.getAttribute('id');
        });
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + current) link.classList.add('active');
        });
    });

    // --- Hero Carousel Auto Slide ---
    const heroCarousel = document.getElementById('heroCarousel');
    if (heroCarousel) {
        new bootstrap.Carousel(heroCarousel, {
            interval: 5000,
            ride: 'carousel',
            pause: false
        });
    }

    // --- Hero Animate on Load ---
    document.querySelectorAll('.animate-hero').forEach(el => {
        const delay = el.dataset.delay || 0;
        el.style.animationDelay = delay + 'ms';
    });

    // --- Scroll Reveal ---
    const revealElements = document.querySelectorAll('.scroll-reveal');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    revealElements.forEach(el => revealObserver.observe(el));

    // --- Room Filtering ---
    const filterBtns = document.querySelectorAll('.filter-btn');
    const roomItems = document.querySelectorAll('.room-item');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.dataset.filter;

            roomItems.forEach(item => {
                if (filter === 'all' || item.dataset.category === filter) {
                    item.classList.remove('hidden');
                    item.classList.add('visible');
                    item.style.display = '';
                } else {
                    item.classList.add('hidden');
                    item.classList.remove('visible');
                    setTimeout(() => {
                        if (item.classList.contains('hidden')) {
                            item.style.display = 'none';
                        }
                    }, 400);
                }
            });
        });
    });

    // --- Booking Price Calculation ---
    const bookRoomType = document.getElementById('bookRoomType');
    const bookCheckIn = document.getElementById('bookCheckIn');
    const bookCheckOut = document.getElementById('bookCheckOut');
    const bookGuests = document.getElementById('bookGuests');

    // Set min dates
    const today = new Date().toISOString().split('T')[0];
    if (bookCheckIn) bookCheckIn.min = today;
    if (bookCheckOut) bookCheckOut.min = today;

    function calculatePrice() {
        const rate = parseInt(bookRoomType.value) || 0;
        const checkIn = bookCheckIn.value;
        const checkOut = bookCheckOut.value;

        let nights = 0;
        if (checkIn && checkOut) {
            const inDate = new Date(checkIn);
            const outDate = new Date(checkOut);
            const diff = outDate - inDate;
            nights = Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
        }

        const subtotal = rate * nights;
        const tax = Math.round(subtotal * 0.18);
        const total = subtotal + tax;

        document.getElementById('summaryRate').textContent = `₹${rate.toLocaleString()} / night`;
        document.getElementById('summaryNights').textContent = nights;
        document.getElementById('summarySubtotal').textContent = `₹${subtotal.toLocaleString()}`;
        document.getElementById('summaryTax').textContent = `₹${tax.toLocaleString()}`;
        document.getElementById('summaryTotal').textContent = `₹${total.toLocaleString()}`;
    }

    [bookRoomType, bookCheckIn, bookCheckOut, bookGuests].forEach(el => {
        if (el) el.addEventListener('change', calculatePrice);
    });

    // Auto-set checkout min date based on check-in
    if (bookCheckIn) {
        bookCheckIn.addEventListener('change', () => {
            const nextDay = new Date(bookCheckIn.value);
            nextDay.setDate(nextDay.getDate() + 1);
            bookCheckOut.min = nextDay.toISOString().split('T')[0];
            if (bookCheckOut.value && bookCheckOut.value <= bookCheckIn.value) {
                bookCheckOut.value = nextDay.toISOString().split('T')[0];
            }
            calculatePrice();
        });
    }

    // --- Hero Search Form ---
    const heroSearchForm = document.getElementById('heroSearchForm');
    if (heroSearchForm) {
        heroSearchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            // Populate booking form
            const heroRoomType = document.getElementById('heroRoomType');
            const heroCheckInVal = document.getElementById('heroCheckIn').value;
            const heroCheckOutVal = document.getElementById('heroCheckOut').value;

            if (heroCheckInVal) bookCheckIn.value = heroCheckInVal;
            if (heroCheckOutVal) bookCheckOut.value = heroCheckOutVal;

            // Match room type
            const roomMap = {
                'treehouse': '4999', 'luxury': '6499', 'cottage': '3799',
                'beachview': '7999', 'honeymoon': '9999', 'family': '12499'
            };
            if (heroRoomType && roomMap[heroRoomType.value]) {
                bookRoomType.value = roomMap[heroRoomType.value];
            }

            calculatePrice();

            // Scroll to booking
            document.getElementById('booking').scrollIntoView({ behavior: 'smooth', block: 'start' });
            showToast('info', 'Please complete your booking details below.');
        });
    }

    // --- Booking Form Submit ---
    const bookingForm = document.getElementById('bookingForm');
    const paymentSection = document.getElementById('paymentSection');
    const bookingInfoCard = document.getElementById('bookingInfoCard');

    if (bookingForm) {
        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const checkIn = bookCheckIn.value;
            const checkOut = bookCheckOut.value;

            if (!checkIn || !checkOut) {
                showToast('error', 'Please select check-in and check-out dates.');
                return;
            }
            if (new Date(checkOut) <= new Date(checkIn)) {
                showToast('error', 'Check-out must be after check-in.');
                return;
            }

            // Show payment section
            paymentSection.style.display = 'block';
            bookingInfoCard.style.display = 'none';
            paymentSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
            showToast('success', 'Please complete your payment to confirm the booking.');
        });
    }

    // --- Payment Toggle ---
    const payToggleBtns = document.querySelectorAll('.pay-toggle-btn');
    const onlinePayment = document.getElementById('onlinePayment');
    const offlinePayment = document.getElementById('offlinePayment');

    payToggleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            payToggleBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const type = btn.dataset.pay;
            onlinePayment.style.display = type === 'online' ? 'block' : 'none';
            offlinePayment.style.display = type === 'offline' ? 'block' : 'none';
        });
    });

    // --- Payment Method Selection ---
    document.querySelectorAll('.pay-option').forEach(opt => {
        opt.addEventListener('click', () => {
            // Remove selected from siblings
            opt.parentElement.querySelectorAll('.pay-option').forEach(o => o.classList.remove('selected'));
            opt.classList.add('selected');

            const method = opt.dataset.method;

            // Show/hide card details
            const cardForm = document.getElementById('cardDetailsForm');
            const upiForm = document.getElementById('upiDetailsForm');
            if (cardForm) cardForm.style.display = method === 'card' ? 'flex' : 'none';
            if (upiForm) upiForm.style.display = (method === 'upi' || method === 'gpay' || method === 'phonepe') ? 'flex' : 'none';

            // Bank details
            const bankDetails = document.getElementById('bankDetails');
            if (bankDetails) bankDetails.style.display = method === 'bank' ? 'block' : 'none';
        });
    });

    // --- Screenshot Upload ---
    const payScreenshot = document.getElementById('payScreenshot');
    const screenshotPreview = document.getElementById('screenshotPreview');

    if (payScreenshot) {
        payScreenshot.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (ev) => {
                    screenshotPreview.innerHTML = `<img src="${ev.target.result}" alt="Payment Screenshot">`;
                    screenshotPreview.classList.add('has-img');
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // --- Confirm Payment ---
    const confirmPaymentBtn = document.getElementById('confirmPaymentBtn');
    if (confirmPaymentBtn) {
        confirmPaymentBtn.addEventListener('click', () => {
            const selectedMethod = document.querySelector('.pay-option.selected');
            if (!selectedMethod) {
                showToast('error', 'Please select a payment method.');
                return;
            }

            // Update status
            const status = document.getElementById('paymentStatus');
            status.innerHTML = '<div class="status-icon success"><i class="fas fa-check-circle"></i></div><span>Payment Confirmed</span>';

            // Show confirmation modal
            const bookName = document.getElementById('bookName').value;
            const bookEmail = document.getElementById('bookEmail').value;
            const checkIn = document.getElementById('bookCheckIn').value;
            const checkOut = document.getElementById('bookCheckOut').value;
            const roomText = document.getElementById('bookRoomType').selectedOptions[0].text;
            const totalAmount = document.getElementById('summaryTotal').textContent;

            const bookingId = 'AUR-' + Date.now().toString(36).toUpperCase();

            document.getElementById('confirmDetails').innerHTML = `
                <p><strong>Booking ID:</strong> ${bookingId}</p>
                <p><strong>Name:</strong> ${bookName}</p>
                <p><strong>Email:</strong> ${bookEmail}</p>
                <p><strong>Room:</strong> ${roomText}</p>
                <p><strong>Check-in:</strong> ${checkIn}</p>
                <p><strong>Check-out:</strong> ${checkOut}</p>
                <p><strong>Total:</strong> ${totalAmount}</p>
                <p><strong>Payment:</strong> ${selectedMethod.querySelector('span').textContent}</p>
            `;

            const modal = new bootstrap.Modal(document.getElementById('confirmationModal'));
            modal.show();

            showToast('success', 'Booking confirmed! Check your email for details.');
        });
    }

    // --- Gallery Lightbox ---
    const galleryImages = [];
    document.querySelectorAll('.gallery-item img').forEach(img => {
        galleryImages.push(img.src);
    });

    let currentGalleryIndex = 0;
    const galleryModalImg = document.getElementById('galleryModalImg');
    const galleryPrev = document.getElementById('galleryPrev');
    const galleryNext = document.getElementById('galleryNext');

    document.querySelectorAll('.gallery-item').forEach(item => {
        item.addEventListener('click', () => {
            currentGalleryIndex = parseInt(item.dataset.index);
            updateGalleryModal();
        });
    });

    function updateGalleryModal() {
        if (galleryImages[currentGalleryIndex]) {
            galleryModalImg.src = galleryImages[currentGalleryIndex];
        }
    }

    if (galleryPrev) {
        galleryPrev.addEventListener('click', () => {
            currentGalleryIndex = (currentGalleryIndex - 1 + galleryImages.length) % galleryImages.length;
            updateGalleryModal();
        });
    }
    if (galleryNext) {
        galleryNext.addEventListener('click', () => {
            currentGalleryIndex = (currentGalleryIndex + 1) % galleryImages.length;
            updateGalleryModal();
        });
    }

    // Keyboard navigation for gallery
    document.addEventListener('keydown', (e) => {
        const modal = document.getElementById('galleryModal');
        if (modal && modal.classList.contains('show')) {
            if (e.key === 'ArrowLeft') galleryPrev.click();
            if (e.key === 'ArrowRight') galleryNext.click();
        }
    });

    // --- Testimonials Slider ---
    const track = document.getElementById('testimonialsTrack');
    const prevBtn = document.getElementById('testPrev');
    const nextBtn = document.getElementById('testNext');
    const dotsContainer = document.getElementById('testDots');

    if (track) {
        const cards = track.querySelectorAll('.testimonial-card');
        let currentTestIndex = 0;
        let cardsPerView = 1;

        function getCardsPerView() {
            if (window.innerWidth >= 992) return 3;
            if (window.innerWidth >= 768) return 2;
            return 1;
        }

        function getMaxIndex() {
            return Math.max(0, cards.length - getCardsPerView());
        }

        function updateTestSlider() {
            cardsPerView = getCardsPerView();
            const maxIdx = getMaxIndex();
            if (currentTestIndex > maxIdx) currentTestIndex = maxIdx;

            const slideWidth = 100 / cardsPerView;
            track.style.transform = `translateX(-${currentTestIndex * slideWidth}%)`;

            // Update dots
            dotsContainer.innerHTML = '';
            for (let i = 0; i <= maxIdx; i++) {
                const dot = document.createElement('span');
                dot.className = 'test-dot' + (i === currentTestIndex ? ' active' : '');
                dot.addEventListener('click', () => {
                    currentTestIndex = i;
                    updateTestSlider();
                });
                dotsContainer.appendChild(dot);
            }
        }

        prevBtn.addEventListener('click', () => {
            currentTestIndex = Math.max(0, currentTestIndex - 1);
            updateTestSlider();
        });

        nextBtn.addEventListener('click', () => {
            currentTestIndex = Math.min(getMaxIndex(), currentTestIndex + 1);
            updateTestSlider();
        });

        // Auto slide
        let autoSlide = setInterval(() => {
            currentTestIndex = currentTestIndex >= getMaxIndex() ? 0 : currentTestIndex + 1;
            updateTestSlider();
        }, 5000);

        // Pause on hover
        track.addEventListener('mouseenter', () => clearInterval(autoSlide));
        track.addEventListener('mouseleave', () => {
            autoSlide = setInterval(() => {
                currentTestIndex = currentTestIndex >= getMaxIndex() ? 0 : currentTestIndex + 1;
                updateTestSlider();
            }, 5000);
        });

        window.addEventListener('resize', updateTestSlider);
        updateTestSlider();
    }

    // --- Contact Form ---
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            showToast('success', 'Message sent successfully! We\'ll get back to you soon.');
            contactForm.reset();
        });
    }

    // --- Newsletter Form ---
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            showToast('success', 'Subscribed! Welcome to the Aurum family.');
            newsletterForm.reset();
        });
    }

    // --- Toast Notification System ---
    function showToast(type, message) {
        const container = document.getElementById('toastContainer');
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            info: 'fas fa-info-circle'
        };

        const toast = document.createElement('div');
        toast.className = `toast-msg ${type}`;
        toast.innerHTML = `<i class="${icons[type]}"></i><span>${message}</span>`;
        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(40px)';
            toast.style.transition = 'all 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }

    // --- Set today as default for hero dates ---
    const heroCheckIn = document.getElementById('heroCheckIn');
    const heroCheckOut = document.getElementById('heroCheckOut');
    if (heroCheckIn) {
        heroCheckIn.min = today;
        heroCheckIn.value = today;
    }
    if (heroCheckOut) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 2);
        heroCheckOut.min = new Date(today).toISOString().split('T')[0];
        heroCheckOut.value = tomorrow.toISOString().split('T')[0];
    }

});