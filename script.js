document.addEventListener('DOMContentLoaded', () => {
    // Mobile Navigation Toggle (responsive)
    const createMobileMenu = () => {
        const navbar = document.querySelector('.navbar');
        const navLinks = document.querySelector('.nav-links');
        if (!navbar || !navLinks) return;

        // Reuse existing toggle if present
        let toggleBtn = navbar.querySelector('.mobile-menu-btn');
        if (!toggleBtn) {
            toggleBtn = document.createElement('button');
            toggleBtn.className = 'mobile-menu-btn';
            toggleBtn.innerHTML = '<img src="assets/download.png" alt="فتح القائمة" class="menu-icon">';
            toggleBtn.ariaLabel = 'فتح القائمة';
            navbar.appendChild(toggleBtn);

            // Fallback to an inline SVG hamburger if image is missing
            const img = toggleBtn.querySelector('img');
            if (img) {
                img.addEventListener('error', () => {
                    toggleBtn.innerHTML = '<svg class="menu-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="3" y="6" width="18" height="2" fill="#fff"/><rect x="3" y="11" width="18" height="2" fill="#fff"/><rect x="3" y="16" width="18" height="2" fill="#fff"/></svg>';
                });
            }
        }

        if (!navLinks.id) navLinks.id = 'primary-nav';
        toggleBtn.setAttribute('aria-controls', navLinks.id);
        toggleBtn.setAttribute('aria-expanded', 'false');

        const setMenuState = (open) => {
            navLinks.classList.toggle('active', open);
            toggleBtn.classList.toggle('active', open);
            toggleBtn.setAttribute('aria-expanded', String(open));
            document.body.classList.toggle('menu-open', open);
        };

        toggleBtn.addEventListener('click', () => {
            setMenuState(!navLinks.classList.contains('active'));
        });

        // Close menu when a nav link is clicked (better UX on mobile)
        navLinks.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => setMenuState(false));
        });

        // Close on outside click or ESC
        document.addEventListener('click', (e) => {
            if (!navbar.contains(e.target)) setMenuState(false);
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') setMenuState(false);
        });

        // Reset state when resizing back to desktop
        window.addEventListener('resize', () => {
            if (window.innerWidth > 768) setMenuState(false);
        });
    };

    createMobileMenu();

    // Dynamic Footer Year
    const updateFooterYear = () => {
        const footerSmall = document.querySelector('.footer-bottom small');
        if (footerSmall) {
            const currentYear = new Date().getFullYear();
            footerSmall.innerHTML = footerSmall.innerHTML.replace(/\d{4}/, currentYear);
        }
    };
    updateFooterYear();

    // --- Navbar transparency over hero (Home only) ---
    const applyNavbarScrollState = () => {
        const navbar = document.querySelector('.navbar');
        if (!navbar) return;

        const atTop = window.scrollY <= 20;
        const isHome = document.body.classList.contains('home');
        if (isHome) {
            navbar.classList.toggle('is-top', atTop);
            navbar.classList.toggle('scrolled', !atTop);
        }

        // Add page-level scroll state for styling buttons on homepage
        document.body.classList.toggle('page-scrolled', !atTop);

        // Condense header on scroll for all pages
        const makeCondensed = window.scrollY > 24;
        navbar.classList.toggle('condensed', makeCondensed);
    };

    // Initialize and bind scroll listener
    applyNavbarScrollState();
    window.addEventListener('scroll', applyNavbarScrollState, { passive: true });

    // --- Hide header on scroll down, show on scroll up ---
    let lastScrollY = window.scrollY;
    const HIDE_THRESHOLD = 100; // px before header can hide
    const DELTA = 6; // minimum scroll delta to toggle

    const handleHeaderHideShow = () => {
        const navbar = document.querySelector('.navbar');
        if (!navbar) return;

        const currentY = window.scrollY;
        const goingDown = currentY > lastScrollY + DELTA;
        const goingUp = currentY < lastScrollY - DELTA;

        // Do not hide if near top or mobile menu is open
        const menuOpen = document.querySelector('.nav-links.active');
        const nearTop = currentY < HIDE_THRESHOLD;

        // Hide on scroll down (beyond threshold), show on scroll up or near top
        if (!menuOpen && goingDown && !nearTop) {
            navbar.classList.add('hidden');
        } else if (goingUp || nearTop) {
            navbar.classList.remove('hidden');
        }

        lastScrollY = currentY;
    };

    window.addEventListener('scroll', handleHeaderHideShow, { passive: true });

    // Contact Form Validation
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            const emailInput = contactForm.querySelector('input[type="email"]');
            const messageInput = contactForm.querySelector('textarea');
            let isValid = true;
            let errorMessage = '';

            if (emailInput && !emailInput.value.includes('@')) {
                isValid = false;
                errorMessage += 'الرجاء إدخال بريد إلكتروني صحيح.\n';
            }

            if (messageInput && messageInput.value.trim().length < 10) {
                isValid = false;
                errorMessage += 'الرسالة يجب أن تكون 10 أحرف على الأقل.\n';
            }

            if (!isValid) {
                e.preventDefault();
                alert(errorMessage);
            }
        });
    }

    // --- NEW: Course Filtering ---
    const searchInput = document.getElementById('courseSearch');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const courseCards = document.querySelectorAll('.course-card');
    const sortSelect = document.getElementById('sortCourses');
    const coursesGrid = document.getElementById('coursesGrid');

    if (searchInput && courseCards.length > 0) {
        // Generate course tags from data-tech
        courseCards.forEach(card => {
            const techAttr = (card.getAttribute('data-tech') || '').trim();
            if (!techAttr) return;
            const tags = techAttr.split(/\s+/).filter(Boolean);
            const tagsWrap = document.createElement('div');
            tagsWrap.className = 'course-tags';
            tags.forEach(t => {
                const chip = document.createElement('span');
                chip.className = 'course-tag';
                chip.textContent = t;
                tagsWrap.appendChild(chip);
            });
            const p = card.querySelector('p');
            if (p) {
                p.insertAdjacentElement('afterend', tagsWrap);
            } else {
                card.insertAdjacentElement('beforeend', tagsWrap);
            }
        });
        const applyCourseActiveFilterBtn = (btn) => {
            filterBtns.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-pressed', 'false');
            });
            if (btn) {
                btn.classList.add('active');
                btn.setAttribute('aria-pressed', 'true');
            }
        };

        const filterCourses = () => {
            const searchTerm = searchInput.value.toLowerCase();
            const activeFilterBtn = document.querySelector('.filter-btn.active');
            const category = activeFilterBtn ? activeFilterBtn.getAttribute('data-filter') : 'all';

            courseCards.forEach(card => {
                const title = card.querySelector('h2').textContent.toLowerCase();
                const desc = card.querySelector('p').textContent.toLowerCase();
                const level = (card.getAttribute('data-level') || '').toLowerCase();
                const techAttr = (card.getAttribute('data-tech') || '').toLowerCase();

                // Tokenize tech tags like library equality (exact match per tag)
                const techTags = techAttr.split(/\s+/).filter(Boolean);

                let categoryMatch = false;
                if (category === 'all') {
                    categoryMatch = true;
                } else if (['beginner', 'intermediate', 'advanced'].includes(category)) {
                    // Level equality like library format matching
                    categoryMatch = level === category;
                } else {
                    // Tech tag exact match (token-based)
                    categoryMatch = techTags.includes(category);
                }

                const textMatch = title.includes(searchTerm) || desc.includes(searchTerm);

                if (categoryMatch && textMatch) {
                    card.style.display = '';
                    card.classList.add('reveal');
                    setTimeout(() => card.classList.add('active'), 50);
                } else {
                    card.style.display = 'none';
                }
            });
        };

        searchInput.addEventListener('input', filterCourses);

        // Initialize active state and handlers like library chips
        const defaultBtn = document.querySelector('.filter-btn.active');
        applyCourseActiveFilterBtn(defaultBtn);
        filterCourses();

        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                applyCourseActiveFilterBtn(btn);
                filterCourses();
            });
        });

        // Sorting logic
        const levelRank = { beginner: 1, intermediate: 2, advanced: 3 };
        const sortCourses = (mode) => {
            if (!coursesGrid) return;
            const cardsArr = Array.from(courseCards);
            let comparator;
            switch (mode) {
                case 'title':
                    comparator = (a, b) => a.querySelector('h2').textContent.localeCompare(b.querySelector('h2').textContent, 'ar');
                    break;
                case 'level':
                    comparator = (a, b) => (levelRank[a.getAttribute('data-level')] || 99) - (levelRank[b.getAttribute('data-level')] || 99);
                    break;
                case 'weeks':
                    comparator = (a, b) => (parseInt(a.getAttribute('data-weeks') || '999', 10)) - (parseInt(b.getAttribute('data-weeks') || '999', 10));
                    break;
                default:
                    comparator = null;
            }
            if (comparator) {
                cardsArr.sort(comparator).forEach(card => coursesGrid.appendChild(card));
            }
        };
        sortSelect?.addEventListener('change', () => sortCourses(sortSelect.value));
        // No default sorting applied; respects DOM order.
    }

    // --- NEW: FAQ Accordion ---
    const accordionHeaders = document.querySelectorAll('.accordion-header');
    const accordionItems = document.querySelectorAll('.accordion .accordion-item');
    accordionHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const item = header.parentElement;
            const content = item.querySelector('.accordion-content');

            const isCurrentlyOpen = item.classList.contains('accordion-open');

            // Close all items first
            accordionItems.forEach(it => {
                it.classList.remove('accordion-open');
                const c = it.querySelector('.accordion-content');
                if (c) c.style.maxHeight = '0';
                const h = it.querySelector('.accordion-header');
                if (h) h.setAttribute('aria-expanded', 'false');
            });

            // If the clicked item was not open, open it
            if (!isCurrentlyOpen) {
                item.classList.add('accordion-open');
                // Temporarily set to 'none' to get accurate scrollHeight
                content.style.maxHeight = 'none';
                const height = content.scrollHeight;
                // Set back to 0 momentarily for smooth transition
                content.style.maxHeight = '0';
                // Use setTimeout to trigger transition
                setTimeout(() => {
                    content.style.maxHeight = height + 'px';
                }, 10);
                header.setAttribute('aria-expanded', 'true');
            }
        });
    });

    // --- NEW: Scroll Animations ---
    const revealElements = document.querySelectorAll('section, .card, .course-card, .accordion-item');

    // Initial setup
    revealElements.forEach(el => el.classList.add('reveal'));

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                revealObserver.unobserve(entry.target); // Only animate once
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // --- NEW: Library Search + Filters ---
    const librarySearchInput = document.getElementById('librarySearch');
    const libraryFilterBtns = document.querySelectorAll('.library-filter-btn');
    const resourceCards = document.querySelectorAll('.resource-card');

    const applyActiveFilterBtn = (btn) => {
        libraryFilterBtns.forEach(b => {
            b.classList.remove('active');
            b.setAttribute('aria-pressed', 'false');
        });
        if (btn) {
            btn.classList.add('active');
            btn.setAttribute('aria-pressed', 'true');
        }
    };

    const filterLibrary = () => {
        const term = (librarySearchInput?.value || '').toLowerCase();
        const activeBtn = document.querySelector('.library-filter-btn.active');
        const fmt = activeBtn ? activeBtn.getAttribute('data-format') : 'all';

        resourceCards.forEach(card => {
            const title = card.querySelector('h2')?.textContent.toLowerCase() || '';
            const desc = card.querySelector('p')?.textContent.toLowerCase() || '';
            const format = card.getAttribute('data-format') || 'guide';

            const textMatch = !term || title.includes(term) || desc.includes(term);
            const formatMatch = fmt === 'all' || fmt === format;

            if (textMatch && formatMatch) {
                card.style.display = '';
                card.classList.add('reveal');
                setTimeout(() => card.classList.add('active'), 30);
            } else {
                card.style.display = 'none';
            }
        });
    };

    if (resourceCards.length > 0) {
        // Initialize default active button
        const defaultBtn = document.querySelector('.library-filter-btn.active');
        applyActiveFilterBtn(defaultBtn);
        filterLibrary();

        librarySearchInput?.addEventListener('input', filterLibrary);
        libraryFilterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                applyActiveFilterBtn(btn);
                filterLibrary();
            });
        });
    }

    // --- NEW: Library Favorites (localStorage) ---
    const FAVORITES_KEY = 'libraryFavorites';
    const loadFavorites = () => {
        try {
            const raw = localStorage.getItem(FAVORITES_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch (_) {
            return [];
        }
    };
    const saveFavorites = (items) => {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(items));
    };

    const favorites = loadFavorites();
    resourceCards.forEach(card => {
        const title = card.querySelector('h2')?.textContent.trim();
        const favBtn = card.querySelector('.favorite-btn');
        if (!favBtn || !title) return;

        const isFav = favorites.includes(title);
        if (isFav) {
            favBtn.classList.add('active');
            favBtn.textContent = '★';
            favBtn.setAttribute('aria-label', 'إزالة من المفضلة');
            favBtn.setAttribute('title', 'إزالة من المفضلة');
        }

        favBtn.addEventListener('click', () => {
            const idx = favorites.indexOf(title);
            if (idx >= 0) {
                favorites.splice(idx, 1);
                favBtn.classList.remove('active');
                favBtn.textContent = '⭐';
                favBtn.setAttribute('aria-label', 'إضافة إلى المفضلة');
                favBtn.setAttribute('title', 'إضافة إلى المفضلة');
            } else {
                favorites.push(title);
                favBtn.classList.add('active');
                favBtn.textContent = '★';
                favBtn.setAttribute('aria-label', 'إزالة من المفضلة');
                favBtn.setAttribute('title', 'إزالة من المفضلة');
            }
            saveFavorites(favorites);
        });
    });

    // --- NEW: PDF Viewer Modal ---
    const pdfOverlay = document.getElementById('pdfViewer');
    const pdfFrame = pdfOverlay ? pdfOverlay.querySelector('.pdf-frame') : null;
    const pdfClose = pdfOverlay ? pdfOverlay.querySelector('.pdf-close') : null;

    const openPdfViewer = (url) => {
        if (!pdfOverlay || !pdfFrame) return;
        pdfFrame.src = url;
        pdfOverlay.classList.add('open');
        pdfOverlay.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    };

    const closePdfViewer = () => {
        if (!pdfOverlay || !pdfFrame) return;
        pdfOverlay.classList.remove('open');
        pdfOverlay.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        // Reset src to free memory
        setTimeout(() => { pdfFrame.src = ''; }, 150);
    };

    if (pdfOverlay && pdfClose) {
        pdfClose.addEventListener('click', closePdfViewer);
        pdfOverlay.addEventListener('click', (e) => {
            if (e.target === pdfOverlay) closePdfViewer();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && pdfOverlay.classList.contains('open')) closePdfViewer();
        });
    }

    // Intercept read buttons with data-src to open in viewer
    const readBtns = document.querySelectorAll('.resource-card .read-btn');
    readBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const src = btn.getAttribute('data-src');
            if (src && src !== '#') {
                e.preventDefault();
                openPdfViewer(src);
            }
        });
    });

    // --- NEW: Trainer photo fallback ---
    const trainerPhotos = document.querySelectorAll('.instructor-photo[data-fallback]');
    trainerPhotos.forEach(img => {
        const fallback = img.getAttribute('data-fallback');
        if (!fallback) return;
        img.addEventListener('error', () => {
            if (img.src !== fallback) {
                img.src = fallback;
            }
        });
    });
});
