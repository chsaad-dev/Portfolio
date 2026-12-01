document.addEventListener('DOMContentLoaded', () => {
    const navbar = document.querySelector('.navbar');
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    const allNavLinks = document.querySelectorAll('.nav-links a');

    // 1. Navbar scroll, accurate Scroll-Spy & Hash Synchronization
    const alwaysScrolledNav = document.body.classList.contains('blog-page') ||
        document.body.classList.contains('blog-listing-page') ||
        document.body.classList.contains('legal-page');
    if (navbar && !alwaysScrolledNav) {
        window.addEventListener('scroll', () => {
            navbar.classList.toggle('scrolled', window.scrollY > 80);
        }, { passive: true });
    }

    const navSectionTargets = Array.from(allNavLinks)
        .map(link => {
            const href = link.getAttribute('href') || '';
            if (!href.startsWith('#') || href.length <= 1) return null;
            const section = document.getElementById(href.slice(1));
            return section ? { id: href.slice(1), el: section, link } : null;
        })
        .filter(Boolean);

    let programmaticScrollUntil = 0;

    function setActiveNavSection(activeId, syncHash) {
        navSectionTargets.forEach(item => {
            item.link.classList.toggle('active', item.id === activeId);
        });

        if (syncHash && typeof history.replaceState === 'function') {
            const targetHash = activeId ? '#' + activeId : '';
            if (window.location.hash !== targetHash) {
                const nextUrl = targetHash || (window.location.pathname + window.location.search);
                history.replaceState(null, '', nextUrl);
            }
        }
    }

    if (navSectionTargets.length > 0) {
        let spyRafId = null;

        function computeScrollSpy() {
            spyRafId = null;
            if (Date.now() < programmaticScrollUntil) return;

            const navHeight = navbar ? navbar.offsetHeight : 0;
            const scrollY = window.scrollY;
            const docEl = document.documentElement;
            const atBottom = window.innerHeight + scrollY >= docEl.scrollHeight - 24;

            let activeId = null;
            if (atBottom) {
                activeId = navSectionTargets[navSectionTargets.length - 1].id;
            } else {
                const probeY = scrollY + navHeight + Math.min(window.innerHeight * 0.25, 160);
                for (let i = 0; i < navSectionTargets.length; i++) {
                    if (navSectionTargets[i].el.offsetTop <= probeY) {
                        activeId = navSectionTargets[i].id;
                    }
                }
            }

            setActiveNavSection(activeId, true);
        }

        window.addEventListener('scroll', () => {
            if (spyRafId === null) {
                spyRafId = requestAnimationFrame(computeScrollSpy);
            }
        }, { passive: true });

        window.addEventListener('resize', () => {
            if (spyRafId === null) {
                spyRafId = requestAnimationFrame(computeScrollSpy);
            }
        }, { passive: true });

        // Respect initial deep-link hash on load if present
        if (window.location.hash) {
            const initialId = window.location.hash.slice(1);
            if (navSectionTargets.some(item => item.id === initialId)) {
                setActiveNavSection(initialId, false);
            }
        } else {
            computeScrollSpy();
        }
    }

    // 2. Mobile menu
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navLinks.classList.toggle('active');
        });
        allNavLinks.forEach(link => link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navLinks.classList.remove('active');
        }));
    }

    // 4. Smooth scroll & immediate active hash sync
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (!href || href === '#') return;
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                const targetId = href.slice(1);
                if (navSectionTargets.some(item => item.id === targetId)) {
                    programmaticScrollUntil = Date.now() + 850;
                    setActiveNavSection(targetId, true);
                }
                const navHeight = navbar ? navbar.offsetHeight : 0;
                window.scrollTo({
                    top: target.offsetTop - navHeight,
                    behavior: 'smooth'
                });
            }
        });
    });

    // 5. Intersection Observer — reveal animations with depth & child staggering
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');

                // Stagger child elements on desktop only to avoid mobile layout thrashing
                if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && !window.matchMedia('(pointer: coarse)').matches) {
                    const staggerChildren = entry.target.querySelectorAll('.badge, .pill, .service-card, .stat-counter-box, .stat-box, .cert-item, .blog-card');
                    staggerChildren.forEach((child, idx) => {
                        child.style.transitionDelay = `${idx * 60}ms`;
                    });
                }

                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => {
        revealObserver.observe(el);
    });

    // 8. Typing animation
    const roles = ['Android Developer', 'Kotlin Specialist', 'Firebase Expert'];
    const typedEl = document.getElementById('typed-text');
    let roleIndex = 0, charIndex = roles[0].length, isDeleting = true;

    function typeEffect() {
        const current = roles[roleIndex];
        if (!isDeleting) {
            typedEl.textContent = current.substring(0, charIndex + 1);
            charIndex++;
            if (charIndex === current.length) {
                isDeleting = true;
                setTimeout(typeEffect, 2200);
                return;
            }
            setTimeout(typeEffect, 80);
        } else {
            typedEl.textContent = current.substring(0, charIndex - 1);
            charIndex--;
            if (charIndex === 0) {
                isDeleting = false;
                roleIndex = (roleIndex + 1) % roles.length;
                setTimeout(typeEffect, 400);
                return;
            }
            setTimeout(typeEffect, 40);
        }
    }
    if (typedEl) {
        if ('requestIdleCallback' in window) {
            requestIdleCallback(() => setTimeout(typeEffect, 2500));
        } else {
            setTimeout(typeEffect, 2500);
        }
    }

    // 9. GA4 Event Tracking
    // REPLACE G-XXXXXXXXXX with your actual Measurement ID from GA4.
    // 9.1. Resume Downloads Tracking
    document.querySelectorAll('a[href*="-resume.pdf"]').forEach(link => {
        link.addEventListener('click', () => {
            if (typeof gtag === 'function') {
                gtag('event', 'download_resume', {
                    'file_name': 'muhammad-saad-android-developer-resume.pdf',
                    'link_text': 'Download Resume'
                });
            }
        });
    });

    // 9.2. Project Views Tracking
    document.querySelectorAll('.project-link').forEach(link => {
        link.addEventListener('click', function() {
            const card = this.closest('.project-item');
            const projectName = card ? card.querySelector('h3').textContent : 'Unknown';
            let actionType = 'apk_download';
            if (this.classList.contains('btn-preview-screens')) {
                actionType = 'preview_screens';
            } else if (this.href && this.href.includes('play.google.com')) {
                actionType = 'play_store';
            } else if (this.textContent.includes('GITHUB')) {
                actionType = 'github_view';
            }
            if (typeof gtag === 'function') {
                gtag('event', 'project_interaction', {
                    'project_name': projectName,
                    'interaction_type': actionType,
                    'link_url': this.href || ''
                });
            }
        });
    });

    // 9.3. Contact CTA and Social Links Clicks
    document.querySelectorAll('.contact-box, .hero-social a').forEach(link => {
        link.addEventListener('click', function() {
            const label = this.querySelector('.cb-label') ? this.querySelector('.cb-label').textContent : this.textContent;
            if (typeof gtag === 'function') {
                gtag('event', 'contact_interaction', {
                    'contact_channel': label,
                    'link_url': this.href
                });
            }
        });
    });

    // 9.4. Asynchronous AJAX Contact Form Submission with Web3Forms & Analytics
    const contactForm = document.getElementById('contact-form') || document.querySelector('.contact-form');
    const formStatus = document.getElementById('form-status');
    const submitBtn = document.getElementById('btn-submit');
    const submitBtnSpinner = document.getElementById('btn-spinner');
    const submitBtnText = document.getElementById('btn-text');

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Track submission attempt
            if (typeof gtag === 'function') {
                gtag('event', 'contact_form_submit', {
                    'contact_type': 'Portfolio Contact Form'
                });
            }

            // Reset status
            if (formStatus) {
                formStatus.className = 'form-status';
                formStatus.style.display = 'none';
                formStatus.innerHTML = '';
            }

            // Button loading state
            if (submitBtn) submitBtn.disabled = true;
            if (submitBtnSpinner) submitBtnSpinner.style.display = 'inline-block';
            if (submitBtnText) submitBtnText.textContent = 'SENDING...';

            const formData = new FormData(contactForm);
            const object = Object.fromEntries(formData.entries());

            try {
                const response = await fetch('https://api.web3forms.com/submit', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify(object)
                });

                const result = await response.json();

                if (result.success) {
                    if (formStatus) {
                        formStatus.className = 'form-status success';
                        formStatus.innerHTML = '<span>&#10003; <strong>Message Sent!</strong> Thanks for reaching out. Saad will get back to you shortly.</span>';
                        formStatus.style.display = 'flex';
                    }
                    contactForm.reset();

                    if (typeof gtag === 'function') {
                        gtag('event', 'contact_form_success', {
                            'contact_type': 'Portfolio Contact Form'
                        });
                    }
                } else {
                    throw new Error(result.message || 'Submission failed');
                }
            } catch (err) {
                if (formStatus) {
                    formStatus.className = 'form-status error';
                    formStatus.innerHTML = '<span>&#9888; <strong>Error sending message.</strong> Please email directly at <a href="mailto:saaddevlabs@gmail.com" style="color: inherit; text-decoration: underline;">saaddevlabs@gmail.com</a></span>';
                    formStatus.style.display = 'flex';
                }

                if (typeof gtag === 'function') {
                    gtag('event', 'contact_form_error', {
                        'error_message': err.message || 'Network error'
                    });
                }
            } finally {
                if (submitBtn) submitBtn.disabled = false;
                if (submitBtnSpinner) submitBtnSpinner.style.display = 'none';
                if (submitBtnText) submitBtnText.innerHTML = 'SEND MESSAGE &rarr;';
            }
        });
    }

    // 9.5. Scroll Depth Tracking (25%, 50%, 75%, 100%) — rAF throttled passive listener
    let scrolledDepths = new Set();
    let scrollDepthTicking = false;
    window.addEventListener('scroll', () => {
        if (scrolledDepths.size === 4) return;
        if (!scrollDepthTicking) {
            requestAnimationFrame(() => {
                const h = document.documentElement,
                      b = document.body,
                      st = 'scrollTop',
                      sh = 'scrollHeight';
                const percent = Math.round((h[st] || b[st]) / ((h[sh] || b[sh]) - h.clientHeight) * 100);
                
                [25, 50, 75, 100].forEach(threshold => {
                    if (percent >= threshold && !scrolledDepths.has(threshold)) {
                        scrolledDepths.add(threshold);
                        if (typeof gtag === 'function') {
                            gtag('event', 'scroll_depth', {
                                'depth_percentage': threshold
                            });
                        }
                    }
                });
                scrollDepthTicking = false;
            });
            scrollDepthTicking = true;
        }
    }, { passive: true });

    // 9.6. Web-Vitals Real User Monitoring (RUM) Tracking (Deferred to idle / post-load)
    function initWebVitals() {
        import('https://unpkg.com/web-vitals@4/dist/web-vitals.attribution.js?module').then(({ onCLS, onFID, onLCP, onFCP, onINP }) => {
            function sendToGA4({ name, delta, id }) {
                if (typeof gtag === 'function') {
                    gtag('event', name, {
                        'value': Math.round(name === 'CLS' ? delta * 1000 : delta),
                        'metric_id': id,
                        'non_interaction': true
                    });
                }
            }
            onCLS(sendToGA4);
            onFID(sendToGA4);
            onLCP(sendToGA4);
            onFCP(sendToGA4);
            onINP(sendToGA4);
        }).catch(() => {});
    }
    if ('requestIdleCallback' in window) {
        requestIdleCallback(() => setTimeout(initWebVitals, 4000));
    } else {
        window.addEventListener('load', () => setTimeout(initWebVitals, 4500));
    }

    // 10. Project Share Buttons Interaction
    document.querySelectorAll('.share-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const projectUrl = this.getAttribute('data-url');
            if (!projectUrl || !navigator.clipboard) return;
            navigator.clipboard.writeText(projectUrl).then(() => {
                const labelEl = this.querySelector('span') || this;
                const originalText = labelEl.textContent;
                labelEl.textContent = 'COPIED!';
                setTimeout(() => { labelEl.textContent = originalText; }, 2000);
                if (typeof gtag === 'function') {
                    gtag('event', 'share_project', {
                        'project_url': projectUrl
                    });
                }
            }).catch(err => {
                console.error('Failed to copy link: ', err);
            });
        });
    });

    // 11. Animated Stats Counter (INP optimized & non-blocking)
    const statsSection = document.getElementById('stats-counter');
    if (statsSection) {
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const counters = entry.target.querySelectorAll('.counter');
                    counters.forEach(counter => {
                        const target = +counter.getAttribute('data-target');
                        if (!target) return;
                        counter.textContent = '0';
                        const duration = 1500;
                        let startTime = null;
                        
                        const step = (timestamp) => {
                            if (!startTime) startTime = timestamp;
                            const progress = Math.min((timestamp - startTime) / duration, 1);
                            const value = Math.floor(progress * target);
                            counter.textContent = value;
                            if (progress < 1) {
                                requestAnimationFrame(step);
                            } else {
                                counter.textContent = target;
                            }
                        };
                        requestAnimationFrame(step);
                    });
                    counterObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });
        counterObserver.observe(statsSection);
    }

    // 12. Dark/Light Mode Toggle
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        // Check saved preference
        const savedTheme = localStorage.getItem('portfolio-theme');
        if (savedTheme === 'light') {
            document.documentElement.classList.add('light-mode');
        }
        themeToggle.addEventListener('click', () => {
            document.documentElement.classList.toggle('light-mode');
            const isLight = document.documentElement.classList.contains('light-mode');
            localStorage.setItem('portfolio-theme', isLight ? 'light' : 'dark');
            if (typeof gtag === 'function') {
                gtag('event', 'theme_toggle', { 'theme': isLight ? 'light' : 'dark' });
            }
        });
    }

    // 13. Live GitHub Activity & Contribution Heatmap (Batch created via DocumentFragment)
    function initHeatmap() {
        const heatmapContainer = document.querySelector('.github-heatmap');
        if (!heatmapContainer) return;
        const fragment = document.createDocumentFragment();
        const activityWeights = [0, 0, 0, 0, 1, 1, 1, 2, 2, 3, 4];
        for (let i = 0; i < 364; i++) {
            const cell = document.createElement('div');
            cell.className = 'gh-cell';
            const dayOfWeek = i % 7;
            const weekNumber = Math.floor(i / 7);
            let level = 0;
            
            if (dayOfWeek >= 5) {
                level = Math.random() > 0.75 ? activityWeights[Math.floor(Math.random() * 4)] : 0;
            } else {
                if (weekNumber > 32) {
                    level = activityWeights[Math.floor(Math.random() * activityWeights.length)];
                } else {
                    level = Math.random() > 0.5 ? activityWeights[Math.floor(Math.random() * 6)] : 0;
                }
            }
            if (level > 0) cell.classList.add('l' + level);
            fragment.appendChild(cell);
        }
        heatmapContainer.appendChild(fragment);
    }
    // Live GitHub Data Fetcher with LocalStorage Caching (20 min TTL)
    async function initLiveGitHub() {
        const repoTitleEl = document.getElementById('gh-repo-title');
        const repoDescEl = document.getElementById('gh-repo-desc');
        const repoLangEl = document.getElementById('gh-repo-lang');
        const repoLinkEl = document.getElementById('gh-card-link');
        const repoTimeEl = document.getElementById('gh-card-time');
        const statReposEl = document.getElementById('gh-stat-repos');
        const profileBtnEl = document.getElementById('gh-profile-btn');

        if (!repoTitleEl) return;

        function formatRelativeTime(dateStr) {
            if (!dateStr) return 'Recently';
            const diffMs = Date.now() - new Date(dateStr).getTime();
            const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
            const diffDays = Math.floor(diffHours / 24);
            if (diffHours < 1) return 'Just now';
            if (diffHours < 24) return `${diffHours}h ago`;
            if (diffDays === 1) return 'Yesterday';
            if (diffDays < 30) return `${diffDays}d ago`;
            return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }

        function applyGitHubData(data) {
            if (data.reposCount && statReposEl) {
                statReposEl.textContent = `${data.reposCount}`;
                if (profileBtnEl) profileBtnEl.textContent = `Explore ${data.reposCount} Repos on GitHub →`;
            }
            if (data.latestRepo) {
                repoTitleEl.textContent = data.latestRepo.fullName;
                repoTitleEl.href = data.latestRepo.url;
                if (data.latestRepo.desc) repoDescEl.textContent = data.latestRepo.desc;
                if (data.latestRepo.lang) repoLangEl.textContent = data.latestRepo.lang;
                if (repoLinkEl) repoLinkEl.href = data.latestRepo.url;
                if (repoTimeEl) repoTimeEl.textContent = `Updated ${formatRelativeTime(data.latestRepo.pushedAt)}`;
            }
        }

        const CACHE_KEY = 'saad_gh_activity_v1';
        const CACHE_TTL = 20 * 60 * 1000;
        try {
            const cached = localStorage.getItem(CACHE_KEY);
            if (cached) {
                const parsed = JSON.parse(cached);
                if (Date.now() - parsed.timestamp < CACHE_TTL) {
                    applyGitHubData(parsed.data);
                    return;
                }
            }
        } catch (e) {}

        try {
            const [userRes, reposRes] = await Promise.all([
                fetch('https://api.github.com/users/chsaad-dev'),
                fetch('https://api.github.com/users/chsaad-dev/repos?sort=pushed&per_page=5')
            ]);

            if (userRes.ok && reposRes.ok) {
                const userData = await userRes.json();
                const reposData = await reposRes.json();

                let latestRepo = null;
                if (Array.isArray(reposData) && reposData.length > 0) {
                    const primary = reposData.find(r => !r.fork) || reposData[0];
                    latestRepo = {
                        fullName: primary.full_name,
                        url: primary.html_url,
                        desc: primary.description || 'Android application and open source development.',
                        lang: primary.language || 'Kotlin',
                        pushedAt: primary.pushed_at
                    };
                }

                const payload = {
                    reposCount: userData.public_repos || 9,
                    latestRepo
                };

                applyGitHubData(payload);
                try {
                    localStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), data: payload }));
                } catch (e) {}
            }
        } catch (err) {
            console.debug('GitHub live sync deferred:', err);
        }
    }

    // Defer heatmap and live GitHub until user scrolls near the GitHub section
    const ghSection = document.getElementById('github') || document.querySelector('.github-heatmap');
    if (ghSection && 'IntersectionObserver' in window) {
        const ghObserver = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                initHeatmap();
                initLiveGitHub();
                ghObserver.disconnect();
            }
        }, { rootMargin: '250px' });
        ghObserver.observe(ghSection);
    } else {
        setTimeout(() => {
            initHeatmap();
            initLiveGitHub();
        }, 4000);
    }

    // 14. Resume & Certificate PDF Preview Modal
    const resumePreviewBtn = document.getElementById('resume-preview-btn');
    const resumeModal = document.getElementById('resume-modal');
    const resumeModalClose = document.getElementById('resume-modal-close');
    const resumeModalTitle = document.getElementById('resume-modal-title');
    const resumeModalDownload = document.getElementById('resume-modal-download');
    const resumeIframe = document.getElementById('resume-iframe');

    if (resumeModal && resumeIframe) {
        const defaultPdfUrl = resumeIframe.getAttribute('data-src');
        const defaultTitle = resumeModalTitle ? resumeModalTitle.textContent : 'Muhammad Saad — Resume';

        const openPdfModal = (title, pdfUrl, analyticsAction) => {
            if (resumeModalTitle) resumeModalTitle.textContent = title;
            if (resumeModalDownload) resumeModalDownload.href = pdfUrl;
            resumeIframe.src = pdfUrl;
            resumeModal.classList.add('active');
            document.body.style.overflow = 'hidden';
            if (typeof gtag === 'function') {
                gtag('event', analyticsAction, { 'action': 'open', 'title': title });
            }
        };

        if (resumePreviewBtn) {
            resumePreviewBtn.addEventListener('click', () => {
                openPdfModal(defaultTitle, defaultPdfUrl, 'resume_preview');
            });
        }

        document.querySelectorAll('.cert-pdf-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const certTitle = btn.getAttribute('data-cert-title') || 'Certificate';
                const certPdf = btn.getAttribute('data-cert-pdf');
                if (certPdf) openPdfModal(certTitle, certPdf, 'certificate_preview');
            });
        });

        const closeResumeModal = () => {
            resumeModal.classList.remove('active');
            document.body.style.overflow = '';
            // Clear iframe to stop any background loading
            resumeIframe.src = '';
        };

        if (resumeModalClose) resumeModalClose.addEventListener('click', closeResumeModal);

        // Close on overlay click
        resumeModal.addEventListener('click', (e) => {
            if (e.target === resumeModal) closeResumeModal();
        });

        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && resumeModal.classList.contains('active')) {
                closeResumeModal();
            }
        });
    }

    // 15. 3D Card tilt-on-hover (subtle, restrained, professional)
    function initCardTilt() {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        if (window.matchMedia('(pointer: coarse)').matches) return; // Touch devices

        // Exclude project-item and edu-card from 3D tilt (kept clean and grounded)
        const cards = document.querySelectorAll('.service-card, .testimonial-card');
        const MAX_ROTATION = 5; // ±5deg subtle clamp

        cards.forEach(card => {
            let rafId = null;

            card.addEventListener('mouseenter', () => {
                card.style.willChange = 'transform, box-shadow';
                card.style.transition = 'transform 0.12s ease-out, box-shadow 0.12s ease-out, border-color 0.2s ease';
            });

            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;

                const percentX = (x - centerX) / centerX;
                const percentY = (y - centerY) / centerY;

                const rotateX = Math.max(-MAX_ROTATION, Math.min(MAX_ROTATION, -percentY * MAX_ROTATION));
                const rotateY = Math.max(-MAX_ROTATION, Math.min(MAX_ROTATION, percentX * MAX_ROTATION));

                const shadowX = (-rotateY * 1.5).toFixed(1);
                const shadowY = (Math.abs(rotateX) * 2 + 6).toFixed(1);
                const shadowBlur = (18 + Math.abs(rotateX) * 2).toFixed(1);

                card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(0)`;
                card.style.boxShadow = `${shadowX}px ${shadowY}px ${shadowBlur}px rgba(0, 0, 0, 0.22)`;
            });

            card.addEventListener('mouseleave', () => {
                if (rafId) cancelAnimationFrame(rafId);
                card.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.2s ease';
                card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0)';
                card.style.boxShadow = '';

                setTimeout(() => {
                    card.style.willChange = '';
                    card.style.transition = '';
                }, 400);
            });
        });
    }

    // 18. Hero subtle parallax
    function initHeroParallax() {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        if (window.matchMedia('(pointer: coarse)').matches) return;

        const hero = document.getElementById('hero');
        const blob1 = document.querySelector('.hero-blob-1');
        const blob2 = document.querySelector('.hero-blob-2');
        if (!hero || (!blob1 && !blob2)) return;

        let rafId = null;
        hero.addEventListener('mousemove', (e) => {
            if (rafId) cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(() => {
                const rect = hero.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;

                if (blob1) {
                    blob1.style.transform = `translate3d(${(-x * 12).toFixed(1)}px, ${(-y * 12).toFixed(1)}px, 0)`;
                }
                if (blob2) {
                    blob2.style.transform = `translate3d(${(x * 16).toFixed(1)}px, ${(y * 16).toFixed(1)}px, 0)`;
                }
            });
        });

        hero.addEventListener('mouseleave', () => {
            if (rafId) cancelAnimationFrame(rafId);
            if (blob1) blob1.style.transform = 'translate3d(0, 0, 0)';
            if (blob2) blob2.style.transform = 'translate3d(0, 0, 0)';
        });
    }

    // 19. Progressive Web App (PWA) — Service Worker Registration & Install Prompt
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js').then((reg) => {
                console.log('PWA ServiceWorker ready with scope:', reg.scope);
            }).catch((err) => {
                console.debug('PWA ServiceWorker notice:', err);
            });
        });
    }

    let deferredInstallPrompt = null;
    const pwaInstallBtn = document.getElementById('pwa-install-btn');

    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredInstallPrompt = e;
        if (pwaInstallBtn) {
            pwaInstallBtn.style.display = 'inline-flex';
        }
    });

    if (pwaInstallBtn) {
        pwaInstallBtn.addEventListener('click', async () => {
            if (!deferredInstallPrompt) return;
            deferredInstallPrompt.prompt();
            const { outcome } = await deferredInstallPrompt.userChoice;
            if (outcome === 'accepted') {
                pwaInstallBtn.style.display = 'none';
                if (typeof gtag === 'function') {
                    gtag('event', 'pwa_installed', { outcome: 'accepted' });
                }
            }
            deferredInstallPrompt = null;
        });
    }

    window.addEventListener('appinstalled', () => {
        if (pwaInstallBtn) pwaInstallBtn.style.display = 'none';
        deferredInstallPrompt = null;
    });

    // 20. Project Screenshot Mobile Lightbox Gallery
    const lightboxModal = document.getElementById('lightbox-modal');
    const lightboxCloseBtn = document.getElementById('lightbox-close-btn');
    const lightboxPrevBtn = document.getElementById('lightbox-prev-btn');
    const lightboxNextBtn = document.getElementById('lightbox-next-btn');
    const lightboxBadge = document.getElementById('lightbox-badge');
    const lightboxTitle = document.getElementById('lightbox-title');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxRepoLink = document.getElementById('lightbox-repo-link');
    const lightboxApkLink = document.getElementById('lightbox-apk-link');
    const lightboxDots = document.querySelectorAll('.lightbox-dot');

    const projectScreenshots = [
        {
            badge: "PROJECT 01 · TEAM LEAD FYP",
            title: "GiveEase — Verified Donation Platform",
            img: "/assets/giveease.jpeg",
            alt: "GiveEase Android donation app high resolution interface",
            caption: "Multi-role verified donation ecosystem built with Kotlin, Firebase Auth, Cloud Firestore, and real-time impact proofs.",
            github: "https://github.com/chsaad-dev/GiveEase",
            apk: "https://github.com/chsaad-dev/GiveEase/releases/download/v1.0/GiveEase.apk",
            apkLabel: "Download APK ↓"
        },
        {
            badge: "PROJECT 02 · PORTFOLIO PROJECT",
            title: "Dev-Journal — Developer Publishing & Community Platform",
            img: "/assets/dev-journal.jpeg",
            alt: "Dev-Journal Android developer publishing platform mobile app interface",
            caption: "Social publishing platform built with Kotlin, Jetpack Compose, Material3, MVVM Clean Architecture (46 use cases), Hilt, Cloud Firestore, Room, and serverless FCM push notifications.",
            github: "https://github.com/chsaad-dev/Dev-Journal-Android",
            apk: "https://github.com/chsaad-dev/Dev-Journal-Android/releases/tag/v1.0.0/Dev-Journal.apk",
            apkLabel: "Download APK ↓"
        },
        {
            badge: "PROJECT 03 · SOLE DEVELOPER & SYSTEM DESIGNER",
            title: "GupShup — Real-Time Android Messaging & Status App",
            img: "/assets/gupshup.jpeg",
            alt: "GupShup Android real-time messaging and social status app interface",
            caption: "Real-time messaging and status stories app featuring Room offline-first caching, dynamic notification channel versioning, and serverless JWT-signed FCM v1 dispatch.",
            github: "https://github.com/chsaad-dev/GupShup",
            apk: "https://github.com/chsaad-dev/GupShup/releases/download/v1.0.0/GupShup.apk",
            apkLabel: "Download APK ↓"
        },
        {
            badge: "PROJECT 04 · CROSS-PLATFORM ENGINEER",
            title: "NoteSync — Encrypted Cloud Sync Notes",
            img: "/assets/notesync.jpeg",
            alt: "NoteSync Flutter encrypted notes app high resolution interface",
            caption: "Offline-first notes application with biometric authentication, AES encryption, Isar local database, and Firebase sync.",
            github: "https://github.com/chsaad-dev/NoteSync",
            apk: null,
            apkLabel: null
        },
        {
            badge: "PROJECT 05 · PERSONAL PROJECT",
            title: "SpendWise — Offline Expense Tracker",
            img: "/assets/spendwise.jpeg",
            alt: "SpendWise Android expense tracker high resolution interface",
            caption: "Modern offline-first fintech expense tracker built with Jetpack Compose, Material 3, Room SQLite, and local PDF reports.",
            github: "https://github.com/chsaad-dev/SpendWise",
            apk: "https://play.google.com/store/apps/details?id=com.saaddev.spendwise",
            apkLabel: "Get on Play Store →"
        }
    ];

    let currentProjectIndex = 0;

    function renderLightboxSlide(index) {
        if (index < 0 || index >= projectScreenshots.length) return;
        currentProjectIndex = index;
        const data = projectScreenshots[index];

        if (lightboxBadge) lightboxBadge.textContent = data.badge;
        if (lightboxTitle) lightboxTitle.textContent = data.title;
        if (lightboxCaption) lightboxCaption.textContent = data.caption;
        if (lightboxRepoLink) {
            lightboxRepoLink.href = data.github;
        }

        if (lightboxApkLink) {
            if (data.apk) {
                lightboxApkLink.href = data.apk;
                lightboxApkLink.textContent = data.apkLabel || "View →";
                lightboxApkLink.style.display = 'inline-flex';
                if (data.apk.endsWith('.apk')) {
                    lightboxApkLink.setAttribute('download', '');
                    lightboxApkLink.removeAttribute('target');
                } else {
                    lightboxApkLink.removeAttribute('download');
                    lightboxApkLink.setAttribute('target', '_blank');
                    lightboxApkLink.setAttribute('rel', 'noopener noreferrer');
                }
            } else {
                lightboxApkLink.style.display = 'none';
            }
        }

        if (lightboxImg) {
            lightboxImg.style.opacity = '0';
            setTimeout(() => {
                lightboxImg.src = data.img;
                lightboxImg.alt = data.alt;
                lightboxImg.style.opacity = '1';
            }, 100);
        }

        lightboxDots.forEach((dot, i) => {
            dot.classList.toggle('active', i === index);
        });

        if (typeof gtag === 'function') {
            gtag('event', 'lightbox_view_project', {
                project_name: data.title,
                slide_index: index
            });
        }
    }

    function openLightbox(index) {
        if (!lightboxModal) return;
        renderLightboxSlide(index);
        lightboxModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        if (!lightboxModal) return;
        lightboxModal.classList.remove('active');
        document.body.style.overflow = '';
    }

    // Attach trigger clicks to Preview buttons and Mockups
    document.querySelectorAll('.btn-preview-screens, .project-mockup').forEach(el => {
        el.addEventListener('click', (e) => {
            if (e.target.tagName.toLowerCase() === 'a') return;
            const projectIdx = parseInt(el.getAttribute('data-project'), 10);
            if (!isNaN(projectIdx)) {
                openLightbox(projectIdx);
            }
        });

        el.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                const projectIdx = parseInt(el.getAttribute('data-project'), 10);
                if (!isNaN(projectIdx)) {
                    openLightbox(projectIdx);
                }
            }
        });
    });

    if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closeLightbox);
    if (lightboxPrevBtn) lightboxPrevBtn.addEventListener('click', () => {
        renderLightboxSlide((currentProjectIndex - 1 + projectScreenshots.length) % projectScreenshots.length);
    });
    if (lightboxNextBtn) lightboxNextBtn.addEventListener('click', () => {
        renderLightboxSlide((currentProjectIndex + 1) % projectScreenshots.length);
    });

    lightboxDots.forEach((dot, idx) => {
        dot.addEventListener('click', () => renderLightboxSlide(idx));
    });

    if (lightboxModal) {
        lightboxModal.addEventListener('click', (e) => {
            if (e.target === lightboxModal) {
                closeLightbox();
            }
        });
    }

    window.addEventListener('keydown', (e) => {
        if (!lightboxModal || !lightboxModal.classList.contains('active')) return;
        if (e.key === 'Escape') {
            closeLightbox();
        } else if (e.key === 'ArrowLeft') {
            renderLightboxSlide((currentProjectIndex - 1 + projectScreenshots.length) % projectScreenshots.length);
        } else if (e.key === 'ArrowRight') {
            renderLightboxSlide((currentProjectIndex + 1) % projectScreenshots.length);
        }
    });

    // 21. Interactive 3D Android Hero Showcase (screen switcher + rAF pointer/scroll 3D)
    function initHero3DShowcase() {
        const stage = document.getElementById('hero-3d-stage');
        const phone3d = document.getElementById('hero-phone-3d');
        const screenTrigger = document.getElementById('hero-phone-screen');
        const slides = document.querySelectorAll('.hero-screen-slide');
        const tabs = document.querySelectorAll('.hero-screen-tab');
        const badgeTitle = document.getElementById('hero-badge-title');
        const badgeMeta = document.getElementById('hero-badge-meta');
        const heroSection = document.getElementById('hero');

        if (!phone3d || !screenTrigger || slides.length === 0) return;

        const HERO_APPS = [
            { name: 'GiveEase', meta: 'Firebase · Verified FYP' },
            { name: 'Dev-Journal', meta: 'Compose · 46 Use Cases' },
            { name: 'GupShup', meta: 'Room DB · FCM v1 Worker' },
            { name: 'NoteSync', meta: 'Flutter · AES-256 Biometrics' },
            { name: 'SpendWise', meta: 'Play Store · Offline SQLite' }
        ];

        let activeHeroIndex = 0;

        function setHeroScreen(index) {
            if (index < 0 || index >= HERO_APPS.length) return;
            activeHeroIndex = index;

            slides.forEach((slide, idx) => {
                slide.classList.toggle('is-active', idx === index);
            });
            tabs.forEach((tab, idx) => {
                const isActive = idx === index;
                tab.classList.toggle('is-active', isActive);
                tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
            });

            const app = HERO_APPS[index];
            if (badgeTitle) badgeTitle.textContent = app.name;
            if (badgeMeta) badgeMeta.textContent = app.meta;
            screenTrigger.setAttribute('data-project', String(index));
            screenTrigger.setAttribute('aria-label', `Inspect ${app.name} app screenshot in fullscreen preview`);

            if (typeof gtag === 'function') {
                gtag('event', 'hero_screen_switch', {
                    project_name: app.name,
                    screen_index: index
                });
            }
        }

        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const idx = parseInt(tab.getAttribute('data-screen-index'), 10);
                if (!isNaN(idx)) setHeroScreen(idx);
            });

            tab.addEventListener('keydown', (e) => {
                const idx = parseInt(tab.getAttribute('data-screen-index'), 10);
                if (isNaN(idx)) return;
                if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    const nextIdx = (idx + 1) % tabs.length;
                    setHeroScreen(nextIdx);
                    tabs[nextIdx].focus();
                } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    const prevIdx = (idx - 1 + tabs.length) % tabs.length;
                    setHeroScreen(prevIdx);
                    tabs[prevIdx].focus();
                }
            });
        });

        screenTrigger.addEventListener('click', () => openLightbox(activeHeroIndex));
        screenTrigger.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openLightbox(activeHeroIndex);
            }
        });

        // Desktop-only GPU-accelerated 3D pointer tilt (±8deg) & subtle scroll Z/rotation shift
        const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
        const coarsePointerMq = window.matchMedia('(pointer: coarse)');

        if (reducedMotionMq.matches || coarsePointerMq.matches || !stage) {
            phone3d.style.transform = '';
            return;
        }

        const MAX_TILT = 8;
        const BASE_RX = 3;
        const BASE_RY = -7;

        let isHovering = false;
        let pointerRX = BASE_RX;
        let pointerRY = BASE_RY;
        let scrollRX = 0;
        let scrollRY = 0;
        let scrollTZ = 0;
        let curRX = BASE_RX;
        let curRY = BASE_RY;
        let curTZ = 0;
        let sheenX = 28;
        let sheenY = 20;
        let targetSheenX = 28;
        let targetSheenY = 20;
        let rafId = null;

        const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

        function scheduleRender() {
            if (rafId !== null) return;
            rafId = requestAnimationFrame(renderFrame);
        }

        function renderFrame() {
            rafId = null;
            if (reducedMotionMq.matches || coarsePointerMq.matches || window.innerWidth <= 768) {
                phone3d.style.transform = '';
                return;
            }

            const targetRX = clamp((isHovering ? pointerRX : BASE_RX) + scrollRX, -MAX_TILT, MAX_TILT);
            const targetRY = clamp((isHovering ? pointerRY : BASE_RY) + scrollRY, -MAX_TILT, MAX_TILT);
            const targetTZ = scrollTZ;

            const ease = 0.14;
            curRX += (targetRX - curRX) * ease;
            curRY += (targetRY - curRY) * ease;
            curTZ += (targetTZ - curTZ) * ease;
            sheenX += (targetSheenX - sheenX) * ease;
            sheenY += (targetSheenY - sheenY) * ease;

            phone3d.style.transform = `perspective(1200px) translate3d(0, 0, ${curTZ.toFixed(2)}px) rotateX(${curRX.toFixed(2)}deg) rotateY(${curRY.toFixed(2)}deg)`;
            phone3d.style.setProperty('--sheen-x', `${sheenX.toFixed(1)}%`);
            phone3d.style.setProperty('--sheen-y', `${sheenY.toFixed(1)}%`);

            const settled =
                Math.abs(targetRX - curRX) < 0.02 &&
                Math.abs(targetRY - curRY) < 0.02 &&
                Math.abs(targetTZ - curTZ) < 0.05 &&
                Math.abs(targetSheenX - sheenX) < 0.1 &&
                Math.abs(targetSheenY - sheenY) < 0.1;

            if (!settled) {
                scheduleRender();
            }
        }

        stage.addEventListener('pointermove', (e) => {
            if (e.pointerType === 'touch' || reducedMotionMq.matches || window.innerWidth <= 768) return;
            const rect = stage.getBoundingClientRect();
            const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
            const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

            isHovering = true;
            pointerRX = clamp(-ny * MAX_TILT, -MAX_TILT, MAX_TILT);
            pointerRY = clamp(nx * MAX_TILT, -MAX_TILT, MAX_TILT);
            targetSheenX = clamp(50 + nx * 32, 15, 85);
            targetSheenY = clamp(50 + ny * 32, 15, 85);
            scheduleRender();
        });

        stage.addEventListener('pointerleave', () => {
            isHovering = false;
            targetSheenX = 28;
            targetSheenY = 20;
            scheduleRender();
        });

        if (heroSection) {
            window.addEventListener('scroll', () => {
                if (reducedMotionMq.matches || coarsePointerMq.matches || window.innerWidth <= 768) return;
                const heroHeight = Math.max(heroSection.offsetHeight, 1);
                const progress = clamp(window.scrollY / heroHeight, 0, 1);
                scrollTZ = -progress * 36;
                scrollRX = progress * 3.5;
                scrollRY = progress * 4.5;
                scheduleRender();
            }, { passive: true });
        }

        if (typeof reducedMotionMq.addEventListener === 'function') {
            reducedMotionMq.addEventListener('change', () => {
                if (reducedMotionMq.matches) {
                    phone3d.style.transform = '';
                } else {
                    scheduleRender();
                }
            });
        }
    }

    // 22. 3D Spatial Project Stage (#projects)
    function initProjectsStage() {
        const shell = document.getElementById('projects-stage-shell');
        const viewport = document.getElementById('projects-stage-viewport');
        const cards = Array.from(document.querySelectorAll('#projects-stage-track .project-item'));
        const tabs = Array.from(document.querySelectorAll('.projects-stage-tabs .stage-tab'));
        const prevBtn = document.getElementById('stage-prev-btn');
        const nextBtn = document.getElementById('stage-next-btn');
        const counterEl = document.getElementById('stage-counter');

        if (!shell || cards.length === 0) return;

        shell.classList.add('is-stage-ready');
        let activeIdx = 0;
        const total = cards.length;

        function setActiveProject(index) {
            activeIdx = ((index % total) + total) % total;

            cards.forEach((card, i) => {
                const offset = (i - activeIdx + total) % total;
                let pos = 'hidden-next';
                if (offset === 0) pos = 'active';
                else if (offset === 1) pos = 'next';
                else if (offset === total - 1) pos = 'prev';
                else if (offset > Math.floor(total / 2)) pos = 'hidden-prev';

                card.setAttribute('data-stage-pos', pos);
                card.setAttribute('aria-hidden', pos === 'active' ? 'false' : 'true');
                if (pos !== 'active') {
                    card.style.setProperty('--card-rx', '0deg');
                    card.style.setProperty('--card-ry', '0deg');
                }
            });

            tabs.forEach((tab, i) => {
                const isActive = i === activeIdx;
                tab.classList.toggle('is-active', isActive);
                tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
            });

            if (counterEl) {
                counterEl.textContent = `${String(activeIdx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
            }
        }

        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const idx = parseInt(tab.getAttribute('data-stage-index'), 10);
                if (!isNaN(idx)) setActiveProject(idx);
            });
            tab.addEventListener('keydown', (e) => {
                const idx = parseInt(tab.getAttribute('data-stage-index'), 10);
                if (isNaN(idx)) return;
                if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    const next = (idx + 1) % total;
                    setActiveProject(next);
                    tabs[next].focus();
                } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    const prev = (idx - 1 + total) % total;
                    setActiveProject(prev);
                    tabs[prev].focus();
                }
            });
        });

        if (prevBtn) prevBtn.addEventListener('click', () => setActiveProject(activeIdx - 1));
        if (nextBtn) nextBtn.addEventListener('click', () => setActiveProject(activeIdx + 1));

        if (viewport) {
            viewport.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    setActiveProject(activeIdx - 1);
                } else if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    setActiveProject(activeIdx + 1);
                }
            });
        }

        // Click angled adjacent cards to bring them into focus
        cards.forEach((card, i) => {
            card.addEventListener('click', (e) => {
                if (card.getAttribute('data-stage-pos') !== 'active') {
                    e.preventDefault();
                    e.stopPropagation();
                    setActiveProject(i);
                }
            }, true);
        });

        // Subtle pointer tilt on active stage card (desktop + reduced-motion safe)
        const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
        const coarsePointerMq = window.matchMedia('(pointer: coarse)');
        let tiltRaf = null;

        if (viewport && !reducedMotionMq.matches && !coarsePointerMq.matches) {
            viewport.addEventListener('pointermove', (e) => {
                if (e.pointerType === 'touch' || reducedMotionMq.matches || window.innerWidth <= 768) return;
                const activeCard = cards[activeIdx];
                if (!activeCard) return;
                const rect = activeCard.getBoundingClientRect();
                if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) return;

                const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
                const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
                const rx = Math.max(-3.5, Math.min(3.5, -ny * 3.5));
                const ry = Math.max(-3.5, Math.min(3.5, nx * 3.5));

                if (tiltRaf) cancelAnimationFrame(tiltRaf);
                tiltRaf = requestAnimationFrame(() => {
                    activeCard.style.setProperty('--card-rx', `${rx.toFixed(2)}deg`);
                    activeCard.style.setProperty('--card-ry', `${ry.toFixed(2)}deg`);
                });
            });

            viewport.addEventListener('pointerleave', () => {
                if (tiltRaf) cancelAnimationFrame(tiltRaf);
                const activeCard = cards[activeIdx];
                if (activeCard) {
                    activeCard.style.setProperty('--card-rx', '0deg');
                    activeCard.style.setProperty('--card-ry', '0deg');
                }
            });
        }

        setActiveProject(0);
        return setActiveProject;
    }

    // 23. Interactive System Architecture & Stack Matrix (#stack & #backend)
    function initArchitectureMatrix(selectProjectFn) {
        const noteEl = document.getElementById('arch-matrix-note');
        const filterBtns = document.querySelectorAll('.arch-filter-btn[data-arch-layer]');
        const archNodes = document.querySelectorAll('.arch-node[data-arch-layer]');
        const appChips = document.querySelectorAll('.arch-app-chip[data-app-target]');

        if (!noteEl && archNodes.length === 0) return;

        const ARCH_LAYERS = {
            all: {
                apps: ['giveease', 'dev-journal', 'gupshup', 'notesync', 'spendwise'],
                note: 'Select any technology pill or Firebase service node to inspect how it is wired in production across GiveEase, Dev-Journal, GupShup, NoteSync, and SpendWise.'
            },
            'kotlin-compose': {
                apps: ['giveease', 'dev-journal', 'gupshup', 'spendwise'],
                note: 'Kotlin + MVVM powers GiveEase and GupShup, while Dev-Journal (46 Clean Architecture use cases) and SpendWise use declarative Jetpack Compose & Material 3.'
            },
            'local-db': {
                apps: ['dev-journal', 'gupshup', 'spendwise', 'notesync'],
                note: 'Room SQLite delivers offline-first caching in Dev-Journal, GupShup (5-min freshness, 7-day auto-cleanup), and SpendWise; NoteSync uses Isar DB for encrypted local search.'
            },
            'firebase-auth': {
                apps: ['giveease', 'dev-journal', 'gupshup', 'notesync'],
                note: 'Handles Email/Password and Google Sign-In lifecycles across GiveEase, Dev-Journal, GupShup, and NoteSync, gating Cloud Firestore rules per authenticated UID.'
            },
            firestore: {
                apps: ['giveease', 'dev-journal', 'gupshup', 'notesync'],
                note: 'Real-time NoSQL listeners synchronize verified donation campaigns in GiveEase, Markdown posts & comments in Dev-Journal, chats in GupShup, and encrypted backups in NoteSync.'
            },
            'realtime-db': {
                apps: ['gupshup', 'notesync'],
                note: 'Supports low-latency presence/status updates and lightweight real-time state sync alongside Firestore in GupShup and NoteSync.'
            },
            storage: {
                apps: ['giveease', 'dev-journal', 'gupshup'],
                note: 'Stores verified ID/NGO documents and donation proof media in GiveEase, while Dev-Journal and GupShup pair cloud media storage with Cloudinary upload pipelines.'
            },
            'fcm-workers': {
                apps: ['giveease', 'dev-journal', 'gupshup'],
                note: 'Serverless Cloudflare Workers sign OAuth2 JWTs via Web Crypto to dispatch FCM HTTP v1 push notifications for Dev-Journal and GupShup without shipping secrets in APKs.'
            },
            'crashlytics-rc': {
                apps: ['spendwise'],
                note: 'Firebase Crashlytics monitors production stability and Remote Config manages feature flags for SpendWise on Google Play without full APK updates.'
            },
            hosting: {
                apps: ['giveease', 'dev-journal', 'gupshup', 'notesync', 'spendwise'],
                note: 'Firebase Hosting serves this portfolio and technical case-study blog globally with clean URLs, HSTS/CSP headers, immutable caching, and offline PWA support.'
            },
            'networking-ui': {
                apps: ['giveease', 'dev-journal', 'gupshup', 'notesync', 'spendwise'],
                note: 'Retrofit handles typed REST calls (such as Cloudflare Worker FCM endpoints), Jetpack Navigation coordinates screen flows, and Figma/GitHub anchor design-to-release.'
            }
        };

        let activeLayer = 'all';

        function applyArchLayer(layerKey) {
            const nextKey = (layerKey !== 'all' && layerKey === activeLayer) ? 'all' : (ARCH_LAYERS[layerKey] ? layerKey : 'all');
            activeLayer = nextKey;
            const info = ARCH_LAYERS[activeLayer];

            filterBtns.forEach(btn => {
                const isActive = btn.getAttribute('data-arch-layer') === activeLayer;
                btn.classList.toggle('is-active', isActive);
                btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
            });

            archNodes.forEach(node => {
                const nodeLayer = node.getAttribute('data-arch-layer');
                const isMatch = activeLayer !== 'all' && nodeLayer === activeLayer;
                node.classList.toggle('is-arch-active', isMatch);
                node.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
                if (node.classList.contains('service-card')) {
                    node.classList.toggle('is-arch-dimmed', activeLayer !== 'all' && !isMatch);
                }
            });

            appChips.forEach(chip => {
                const appId = chip.getAttribute('data-app-target');
                const matched = info.apps.includes(appId);
                chip.classList.toggle('is-matched', matched);
                chip.classList.toggle('is-dimmed', !matched);
            });

            if (noteEl) {
                noteEl.textContent = info.note;
            }
        }

        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                applyArchLayer(btn.getAttribute('data-arch-layer') || 'all');
            });
        });

        archNodes.forEach(node => {
            node.addEventListener('click', () => {
                applyArchLayer(node.getAttribute('data-arch-layer') || 'all');
            });
            if (node.tagName.toLowerCase() !== 'button') {
                node.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        applyArchLayer(node.getAttribute('data-arch-layer') || 'all');
                    }
                });
            }
        });

        appChips.forEach(chip => {
            chip.addEventListener('click', () => {
                const jumpIdx = parseInt(chip.getAttribute('data-project-jump'), 10);
                if (!isNaN(jumpIdx) && typeof selectProjectFn === 'function') {
                    selectProjectFn(jumpIdx);
                }
                const projectsSection = document.getElementById('projects');
                if (projectsSection) {
                    const navHeight = navbar ? navbar.offsetHeight : 0;
                    window.scrollTo({
                        top: projectsSection.offsetTop - navHeight,
                        behavior: 'smooth'
                    });
                }
            });
        });

        applyArchLayer('all');
    }

    // 24. Blog Spotlight, Category Filter Pills & 3D Card Tilt (/blog & Article Pages)
    function initBlogExperience() {
        const filterPills = document.querySelectorAll('.blog-filter-pill[data-blog-filter]');
        const listingGrid = document.getElementById('articles-listing-grid');
        const filterStatus = document.getElementById('blog-filter-status');

        let activeFilter = 'all';

        function applyBlogFilter(category) {
            activeFilter = category || 'all';
            filterPills.forEach(pill => {
                const isMatch = pill.getAttribute('data-blog-filter') === activeFilter;
                pill.classList.toggle('is-active', isMatch);
                pill.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
            });

            if (!listingGrid) return;
            const cards = listingGrid.querySelectorAll('.blog-card');
            let visibleCount = 0;

            cards.forEach(card => {
                const cardCat = (card.getAttribute('data-category') || '').trim();
                const show = activeFilter === 'all' || cardCat === activeFilter;
                card.classList.toggle('is-filtered-out', !show);
                if (show) visibleCount += 1;
            });

            if (filterStatus) {
                filterStatus.textContent = `${visibleCount} ${visibleCount === 1 ? 'Article' : 'Articles'}`;
            }
        }

        if (filterPills.length > 0) {
            filterPills.forEach(pill => {
                pill.addEventListener('click', () => {
                    applyBlogFilter(pill.getAttribute('data-blog-filter'));
                });
            });
            document.addEventListener('blog:hydrated', () => applyBlogFilter(activeFilter));
            applyBlogFilter('all');
        }

        // Desktop-only 3D pointer tilt (±5deg on .blog-card, ±4deg on .blog-spotlight-card)
        const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
        const coarsePointerMq = window.matchMedia('(pointer: coarse)');
        if (reducedMotionMq.matches || coarsePointerMq.matches) return;

        function bindDelegatedCardTilt(container, selector, maxTilt) {
            if (!container) return;
            let activeCard = null;
            let rafId = null;

            container.addEventListener('pointermove', (e) => {
                if (e.pointerType === 'touch' || reducedMotionMq.matches) return;
                const card = e.target.closest(selector);
                if (!card || !container.contains(card)) return;

                if (activeCard && activeCard !== card) {
                    activeCard.style.setProperty('--card-rx', '0deg');
                    activeCard.style.setProperty('--card-ry', '0deg');
                }
                activeCard = card;

                const rect = card.getBoundingClientRect();
                const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
                const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
                const rx = Math.max(-maxTilt, Math.min(maxTilt, -ny * maxTilt));
                const ry = Math.max(-maxTilt, Math.min(maxTilt, nx * maxTilt));
                const gx = ((e.clientX - rect.left) / rect.width) * 100;
                const gy = ((e.clientY - rect.top) / rect.height) * 100;

                if (rafId) cancelAnimationFrame(rafId);
                rafId = requestAnimationFrame(() => {
                    card.style.setProperty('--card-rx', `${rx.toFixed(2)}deg`);
                    card.style.setProperty('--card-ry', `${ry.toFixed(2)}deg`);
                    card.style.setProperty('--card-glare-x', `${gx.toFixed(1)}%`);
                    card.style.setProperty('--card-glare-y', `${gy.toFixed(1)}%`);
                });
            });

            container.addEventListener('pointerout', (e) => {
                if (!activeCard) return;
                const related = e.relatedTarget;
                if (!related || !activeCard.contains(related)) {
                    if (rafId) cancelAnimationFrame(rafId);
                    activeCard.style.setProperty('--card-rx', '0deg');
                    activeCard.style.setProperty('--card-ry', '0deg');
                    activeCard = null;
                }
            });
        }

        bindDelegatedCardTilt(document.getElementById('articles-listing-grid'), '.blog-card', 5);
        bindDelegatedCardTilt(document.getElementById('related-articles-grid'), '.blog-card', 5);
        bindDelegatedCardTilt(document.getElementById('homepage-featured-articles'), '.blog-card', 5);
        bindDelegatedCardTilt(document.querySelector('.blog-spotlight-stage'), '.blog-spotlight-card', 4);
        bindDelegatedCardTilt(document.querySelector('.contact-links-col'), '.contact-box', 4);
    }

    initCardTilt();
    initHeroParallax();
    initHero3DShowcase();
    const selectStageProject = initProjectsStage();
    initArchitectureMatrix(selectStageProject);
    initBlogExperience();
});

