/* ----------------------------------------------------
   Regional Premium İnşaat - Website Interactive Script
   ---------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // 1. Mobile Drawer Navigation & Sticky Header
    // ==========================================
    const header = document.getElementById('main-header');
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const mobileDrawer = document.getElementById('mobile-drawer-menu');
    const mobileMenuClose = document.getElementById('mobile-menu-close');
    const menuOverlay = document.getElementById('menu-overlay');
    const drawerLinks = document.querySelectorAll('.drawer-link');

    // Sticky Header Scroll effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Mobile Drawer opening
    const openDrawer = () => {
        mobileDrawer.classList.add('open');
        menuOverlay.classList.add('show');
        document.body.style.overflow = 'hidden'; // Prevent main page scrolling
    };

    // Mobile Drawer closing
    const closeDrawer = () => {
        mobileDrawer.classList.remove('open');
        menuOverlay.classList.remove('show');
        document.body.style.overflow = '';
    };

    mobileMenuToggle.addEventListener('click', openDrawer);
    mobileMenuClose.addEventListener('click', closeDrawer);
    menuOverlay.addEventListener('click', closeDrawer);

    // Close drawer when link clicked
    drawerLinks.forEach(link => {
        link.addEventListener('click', closeDrawer);
    });


    // ==========================================
    // 2. Hero Slider / Carousel with Progress Bar
    // ==========================================
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.slider-dots .dot');
    const prevBtn = document.getElementById('slider-prev-btn');
    const nextBtn = document.getElementById('slider-next-btn');
    const progressBar = document.getElementById('slider-progress');
    
    let currentSlide = 0;
    const slideIntervalTime = 6000; // 6 seconds slide interval
    let slideTimer;
    let progressInterval;
    let progressPercent = 0;

    // Reset and start slide progress bar animation
    const resetProgressBar = () => {
        clearInterval(progressInterval);
        progressPercent = 0;
        progressBar.style.width = '0%';
        
        const stepTime = 50; // Update progress bar every 50ms
        const increment = (stepTime / slideIntervalTime) * 100;
        
        progressInterval = setInterval(() => {
            progressPercent += increment;
            if (progressPercent >= 100) {
                progressPercent = 100;
                clearInterval(progressInterval);
            }
            progressBar.style.width = `${progressPercent}%`;
        }, stepTime);
    };

    // Main show slide function
    const showSlide = (index) => {
        // Remove active class from current slides and dots
        slides[currentSlide].classList.remove('active');
        dots[currentSlide].classList.remove('active');
        
        // Update current slide index (handle boundaries)
        currentSlide = (index + slides.length) % slides.length;
        
        // Add active class to new slide and dot
        slides[currentSlide].classList.add('active');
        dots[currentSlide].classList.add('active');
        
        // Reset timers
        resetProgressBar();
        startAutoSlide();
    };

    const startAutoSlide = () => {
        clearInterval(slideTimer);
        slideTimer = setInterval(() => {
            showSlide(currentSlide + 1);
        }, slideIntervalTime);
    };

    // Navigation click events
    nextBtn.addEventListener('click', () => {
        showSlide(currentSlide + 1);
    });

    prevBtn.addEventListener('click', () => {
        showSlide(currentSlide - 1);
    });

    // Dot indicators clicks
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            showSlide(index);
        });
    });

    // Initialize slider timers on load
    resetProgressBar();
    startAutoSlide();


    // ==========================================
    // 3. Animated Statistics Counter on Scroll
    // ==========================================
    const statsSection = document.getElementById('highlights');
    const statNumbers = document.querySelectorAll('.stat-number');
    let countersStarted = false;

    const startCounters = () => {
        statNumbers.forEach(stat => {
            const target = parseInt(stat.getAttribute('data-target'), 10);
            const duration = 2000; // Animation duration in ms
            const stepTime = Math.max(Math.floor(duration / target), 15);
            let current = 0;
            
            const timer = setInterval(() => {
                current += Math.ceil(target / (duration / stepTime));
                if (current >= target) {
                    stat.textContent = target + (stat.parentElement.querySelector('.stat-label').textContent.includes('%') || stat.getAttribute('data-target') === '98' ? '%' : '+');
                    if (target === 12) stat.textContent = target; // Years exp is solid number
                    clearInterval(timer);
                } else {
                    stat.textContent = current;
                }
            }, stepTime);
        });
    };

    // Intersection Observer to start counters when visible
    const observerOptions = {
        root: null,
        threshold: 0.15 // Start when 15% of section is visible
    };

    const statsObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !countersStarted) {
                countersStarted = true;
                startCounters();
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    if (statsSection) {
        statsObserver.observe(statsSection);
    }


    // ==========================================
    // 4. Portfolio Tag Filtering
    // ==========================================
    const filterButtons = document.querySelectorAll('.filter-btn');
    const portfolioItems = document.querySelectorAll('.portfolio-item');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active state from all buttons
            filterButtons.forEach(b => b.classList.remove('active'));
            // Add active to clicked button
            btn.classList.add('active');
            
            const filterValue = btn.getAttribute('data-filter');
            
            portfolioItems.forEach(item => {
                const category = item.getAttribute('data-category');
                
                if (filterValue === 'all' || category === filterValue) {
                    item.classList.add('show');
                } else {
                    item.classList.remove('show');
                }
            });
        });
    });


    // ==========================================
    // 2a. Before/After Image Slider Drag Logic
    // ==========================================
    const baContainer = document.querySelector('.before-after-slider-container');
    const baDivider = document.getElementById('ba-drag-divider');
    const baAfterLayer = document.getElementById('after-image-layer');

    if (baContainer && baDivider && baAfterLayer) {
        let isDragging = false;

        const setPosition = (clientX) => {
            const rect = baContainer.getBoundingClientRect();
            const position = clientX - rect.left;
            let percentage = (position / rect.width) * 100;

            // Boundary constraints
            if (percentage < 0) percentage = 0;
            if (percentage > 100) percentage = 100;

            // Apply widths and positions
            baDivider.style.left = `${percentage}%`;
            baAfterLayer.style.width = `${percentage}%`;
        };

        const onStart = (e) => {
            isDragging = true;
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            setPosition(clientX);
        };

        const onMove = (e) => {
            if (!isDragging) return;
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            setPosition(clientX);
        };

        const onEnd = () => {
            isDragging = false;
        };

        // Desktop Events
        baDivider.addEventListener('mousedown', onStart);
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onEnd);

        // Touch/Mobile Events
        baDivider.addEventListener('touchstart', onStart);
        window.addEventListener('touchmove', onMove);
        window.addEventListener('touchend', onEnd);

        // Responsive resize sync for clipping
        const updateWidth = () => {
            const rect = baContainer.getBoundingClientRect();
            baContainer.style.setProperty('--container-width', `${rect.width}px`);
        };
        window.addEventListener('resize', updateWidth);
        updateWidth();
    }


    // ==========================================
    // 5. Upgraded Luxury Cost Calculator
    // ==========================================
    const spaceOptions = document.querySelectorAll('.select-space-type .calc-option');
    const serviceOptions = document.querySelectorAll('.select-service .calc-option');
    const packageOptions = document.querySelectorAll('.select-package .calc-option');
    const areaRange = document.getElementById('calc-area-range');
    const areaDisplay = document.getElementById('calc-area-display');
    const m2PriceDisplay = document.getElementById('calc-m2-price');
    const totalPriceDisplay = document.getElementById('calc-total-price');
    const calcOfferBtn = document.getElementById('calc-offer-btn');
    const contactServiceSelect = document.getElementById('form-service');
    const packageChecklist = document.getElementById('calc-package-checklist');
    const smetaTbody = document.getElementById('calc-smeta-tbody');

    let selectedSpaceFactor = 1.0;
    let selectedServicePriceFactor = 1.0;
    let selectedPackageBasePrice = 300; // AZN per m2
    let areaValue = 100; // Initial m2

    // Package contents database for checklists
    const packageDatabase = {
        standart: [
            "Tikinti, montaj və suvaq usta xidmətləri",
            "Milli sement, qum, astar-üzlük suvaq materialları",
            "Qoşulma nöqtələrinə qədər elektrik və santexnika boruları",
            "Məhdud çeşiddə yerli divar kağızları və 32-ci sinif laminat döşəmə",
            "1 il rəsmi zəmanət müqaviləsi"
        ],
        premium: [
            "Eksklüziv 3D interyer dizayn layihəsi (pulsuz)",
            "İtaliya və Türkiyə istehsalı lüks yuyula bilən divar kağızları",
            "Almaniya istehsalı 33-cü sinif suya davamlı qalın laminat döşəmə",
            "Modern gizli işıqlandırma, asma tavan və led profillər",
            "Premium santexnika və kran dəstləri (Grohe, Vitra)",
            "3 il rəsmi keyfiyyət zəmanəti və dizayner müəllif nəzarəti"
        ],
        luks: [
            "Tam həcmli memarlıq layihəsi, 3D vizuallaşdırma və VR tur hazırlığı",
            "Döşəmə və divarlar üçün təbii mərmər və qranit işləmələri",
            "İtalyan parket döşəmə, gizli qapılar və xüsusi dizayn asma tavanlar",
            "İnteqrasiya edilmiş \"Ağıllı Ev\" (Smart Home) alt-yapı sistemləri",
            "Gizli duş və asma tualet sistemləri (Geberit, Hansgrohe)",
            "5 il tam dövlət reyestr zəmanəti və 7/24 təcili usta xidməti"
        ]
    };

    // Format currency to local format e.g. 30 000
    const formatCurrency = (val) => {
        return new Intl.NumberFormat('az-AZ').format(val);
    };

    const updatePackageChecklist = () => {
        const activePackage = document.querySelector('.select-package .calc-option.active').getAttribute('data-package');
        const points = packageDatabase[activePackage] || [];
        
        if (packageChecklist) {
            packageChecklist.innerHTML = points.map(pt => `
                <li><i class="fa-solid fa-circle-check"></i> <span>${pt}</span></li>
            `).join('');
        }
    };

    const calculateBudget = () => {
        // Calculate price per m2 with space factor and service factor
        const pricePerM2 = Math.round(selectedPackageBasePrice * selectedServicePriceFactor * selectedSpaceFactor);
        const totalCost = pricePerM2 * areaValue;

        // Smeta Breakdown shares: Design: 10%, Labor: 35%, Materials: 55%
        const designCost = Math.round(totalCost * 0.10);
        const laborCost = Math.round(totalCost * 0.35);
        const materialsCost = Math.round(totalCost * 0.55);

        // Update UI displays
        m2PriceDisplay.textContent = `${formatCurrency(pricePerM2)} AZN`;
        totalPriceDisplay.textContent = `${formatCurrency(totalCost)} AZN`;

        // Render Smeta Rows
        if (smetaTbody) {
            smetaTbody.innerHTML = `
                <tr>
                    <td>Dizayn və Layihələndirmə</td>
                    <td>10%</td>
                    <td>${formatCurrency(designCost)} AZN</td>
                </tr>
                <tr>
                    <td>Usta xidməti və Fəhləlik</td>
                    <td>35%</td>
                    <td>${formatCurrency(laborCost)} AZN</td>
                </tr>
                <tr>
                    <td>Tikinti-Təmir Materialları</td>
                    <td>55%</td>
                    <td>${formatCurrency(materialsCost)} AZN</td>
                </tr>
                <tr style="font-weight: bold; background-color: rgba(181, 148, 56, 0.05);">
                    <td>Cəmi Smeta:</td>
                    <td>100%</td>
                    <td>${formatCurrency(totalCost)} AZN</td>
                </tr>
            `;
        }
    };

    // Space Type Option Selection
    spaceOptions.forEach(opt => {
        opt.addEventListener('click', () => {
            spaceOptions.forEach(o => o.classList.remove('active'));
            opt.classList.add('active');
            selectedSpaceFactor = parseFloat(opt.getAttribute('data-space-factor'));
            calculateBudget();
        });
    });

    // Service Option Selection
    serviceOptions.forEach(opt => {
        opt.addEventListener('click', () => {
            serviceOptions.forEach(o => o.classList.remove('active'));
            opt.classList.add('active');
            selectedServicePriceFactor = parseFloat(opt.getAttribute('data-price-factor'));
            calculateBudget();
        });
    });

    // Package Option Selection
    packageOptions.forEach(opt => {
        opt.addEventListener('click', () => {
            packageOptions.forEach(o => o.classList.remove('active'));
            opt.classList.add('active');
            selectedPackageBasePrice = parseInt(opt.getAttribute('data-base-price'), 10);
            updatePackageChecklist();
            calculateBudget();
        });
    });

    // Area range slider listener
    areaRange.addEventListener('input', (e) => {
        areaValue = parseInt(e.target.value, 10);
        areaDisplay.textContent = `${areaValue} m²`;
        calculateBudget();
    });

    // Handle "Get Offer" calculator button click
    calcOfferBtn.addEventListener('click', () => {
        // Sync selected calculator service with contact form select option
        const activeService = document.querySelector('.select-service .calc-option.active').getAttribute('data-service');
        if (contactServiceSelect) {
            contactServiceSelect.value = activeService;
        }

        // Fill pre-filled message text in form
        const activeSpaceName = document.querySelector('.select-space-type .calc-option.active span').textContent;
        const activePackageName = document.querySelector('.select-package .calc-option.active .pack-title').textContent;
        const totalBudget = document.getElementById('calc-total-price').textContent;
        const msgTextArea = document.getElementById('form-message');
        
        if (msgTextArea) {
            msgTextArea.value = `Salam, Kalkulyator vasitəsilə təxmini büdcə hesabı çıxartdım. Məkan: ${activeSpaceName}, Sahə: ${areaValue} m², Paket: ${activePackageName}. Hesablanmış cəmi smeta: ${totalBudget}. Zəhmət olmasa, layihələndirmə üçün əlaqə saxlayın.`;
        }

        // Scroll smooth to contact form section
        const contactSection = document.getElementById('contact');
        if (contactSection) {
            contactSection.scrollIntoView({ behavior: 'smooth' });
            
            // Focus on contact name field
            setTimeout(() => {
                const nameInput = document.getElementById('form-name');
                if (nameInput) nameInput.focus();
            }, 800);
        }
    });

    // Initial calculation and checklists on load
    updatePackageChecklist();
    calculateBudget();


    // ==========================================
    // 6. Portfolio Detailed Modals
    // ==========================================
    const projectDetailsModal = document.getElementById('project-details-modal');
    const closeProjectModalBtn = document.getElementById('close-project-modal');
    const projectModalBody = document.getElementById('project-modal-body');
    const viewProjectButtons = document.querySelectorAll('.btn-view-project');

    // Rich mock data for portfolio projects with VR panorama URLs
    const projectDatabase = {
        seabreeze: {
            title: "Sea Breeze Rezidens",
            category: "Fərdi Mənzillər",
            image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
            vrImage: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=2000&q=80",
            desc: "Nardaran qəsəbəsində, Sea Breeze kompleksində yerləşən bu premium villa modern kubik memarlıq üslubunda sıfırdan inşa edilmişdir. Geniş şüşə fasadlar, premium hovuz sistemi və daxili ağıllı ev inteqrasiyası ilə təchiz olunub. İnteryer dizaynında təbii mərmər və qoz ağacından istifadə edilib.",
            area: "420 m²",
            timeline: "10 ay (2024)",
            materials: "İtaliya və Almaniya idxal materialları"
        },
        shuvalan: {
            title: "Modern Villa Konsepti",
            category: "Memarlıq - Layihə",
            image: "https://images.unsplash.com/photo-1503387762-592ded58c45a?auto=format&fit=crop&w=800&q=80",
            vrImage: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=2000&q=80",
            desc: "Şüvəlan qəsəbəsində tikintisi planlaşdırılan fərdi bağ evinin memarlıq layihəsidir. Müasir ekoloji memarlıq tendensiyalarına uyğun olaraq, günəş panelləri ilə enerji təminatı və yağış sularının təmizlənərək bağ suvarılmasında istifadəsi üçün daxili filter sistemləri layihələndirilib.",
            area: "350 m²",
            timeline: "Layihə fazası (2025)",
            materials: "Ekoloji təmiz tikinti blokları, ventilyasiyalı şüşə fasad"
        },
        lounge: {
            title: "Premium Lounge & Restaurant",
            category: "İctimai İaşə",
            image: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
            vrImage: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=2000&q=80",
            desc: "Böyük həcmli ictimai iaşə layihəsi olaraq, Babək prospektində yerləşən bu restoranın həm memarlıq layihəsi, həm daxili interyeri Regional Premium İnşaat tərəfindən açar təslim təhvil verilib. Akustik tavan panelləri və xüsusi işıqlandırma ssenariləri tətbiq olunub.",
            area: "650 m²",
            timeline: "8 ay (2023)",
            materials: "Yanğına davamlı xüsusi panellər, lüks mebel dekoru"
        },
        portbaku: {
            title: "Port Baku Dubleks Mənzil",
            category: "Fərdi Mənzillər",
            image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80",
            vrImage: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=2000&q=80",
            desc: "Port Baku Towers-da yerləşən 2 mərtəbəli penthouse mənzilin tam dizayn və təmir layihəsi. Minimalist neoklassika üslubunda qurulmuş interyerdə xüsusi hazırlanmış asma tavanlar, gizli işıq elementləri və qızılı metal detallar üstünlük təşkil edir.",
            area: "280 m²",
            timeline: "6 ay (2024)",
            materials: "Premium parket, idxal divar kağızları, xüsusi pərdə sistemləri"
        },
        mardakan: {
            title: "Premium Mərdəkan Bağ Evi",
            category: "Memarlıq - Layihə",
            image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80",
            vrImage: "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=2000&q=80",
            desc: "Mərdəkanda inşa olunan bu bağ evi yay və qış aylarında rahat yaşayış üçün nəzərdə tutulub. Layihəyə geniş yay mətbəxi, qış bağı, sauna və daşma tipli hovuz kompleksi daxildir. Landşaft dizaynı ilə tamamlanmış mükəmməl eskiz layihədir.",
            area: "500 m²",
            timeline: "İşçi layihə tamamlanıb (2025)",
            materials: "Təbii aqlay daşları, izolyasiyalı cüt şüşə pəncərələr"
        },
        exotic: {
            title: "Exotic Coast Restaurant",
            category: "İctimai İaşə",
            image: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=80",
            vrImage: "https://images.unsplash.com/photo-1543007630-9710e4a00a20?auto=format&fit=crop&w=2000&q=80",
            desc: "Dəniz kənarında yerləşən panoramik şüşəli restoran layihəsi. Müasir loft-indastrial dizayn cərəyanlarının təsiri ilə hazırlanan məkanda metal və ağacın vəhdəti göz önünə gətirilib. Xüsusi mebellər öz sexlərimizdə istehsal olunub yerləşdirilmişdir.",
            area: "800 m²",
            timeline: "12 ay (2023)",
            materials: "Dəmir-konstruksiyalar, xüsusi bişmiş massiv ağaclar"
        }
    };

    const openProjectModal = (projectId) => {
        const data = projectDatabase[projectId];
        if (!data) return;

        // Render dynamic project HTML with VR support
        projectModalBody.innerHTML = `
            <div class="modal-project-img" id="modal-image-view" style="background-image: url('${data.image}')"></div>
            <div class="modal-project-vr-container" id="modal-vr-view" style="display: none;">
                <div class="vr-panorama-bg" id="vr-panorama-canvas" style="background-image: url('${data.vrImage}'); transform: translateX(-50%);"></div>
                <div class="vr-overlay-badge"><i class="fa-solid fa-circle-dot"></i> Canlı 3D VR Səhnə</div>
                <div class="vr-instructions">Mousu basıb sürüşdürərək otağı fırladın</div>
            </div>
            <div class="modal-project-header">
                <span class="modal-project-tag">${data.category}</span>
                <h3 class="modal-project-title">${data.title}</h3>
            </div>
            <p class="modal-project-desc">${data.desc}</p>
            <div class="modal-project-meta-grid">
                <div class="meta-item">
                    <span class="meta-lbl">Sahə:</span>
                    <span class="meta-val">${data.area}</span>
                </div>
                <div class="meta-item">
                    <span class="meta-lbl">Təhvil müddəti:</span>
                    <span class="meta-val">${data.timeline}</span>
                </div>
                <div class="meta-item">
                    <span class="meta-lbl">Əsas Materiallar:</span>
                    <span class="meta-val">${data.materials}</span>
                </div>
            </div>
            <div class="modal-project-actions" style="display: flex; gap: 12px; flex-wrap: wrap;">
                <a href="#contact" class="btn btn-primary" id="modal-interest-btn" style="flex-grow: 1;">Bu layihə oxşarını sifariş et</a>
                <button class="btn btn-outline btn-vr-toggle" id="modal-vr-toggle-btn" style="flex-grow: 1;"><i class="fa-solid fa-cube"></i> 3D VR Turu Başlat</button>
            </div>
        `;

        projectDetailsModal.classList.add('show');
        document.body.style.overflow = 'hidden';

        // VR Toggle and Dragging handler setup
        const vrToggleBtn = document.getElementById('modal-vr-toggle-btn');
        const imageView = document.getElementById('modal-image-view');
        const vrView = document.getElementById('modal-vr-view');
        const vrCanvas = document.getElementById('vr-panorama-canvas');

        if (vrToggleBtn && imageView && vrView && vrCanvas) {
            let vrActive = false;
            let isPanning = false;
            let startX = 0;
            let currentTranslate = -50; // starts centered on the 250% wide canvas

            vrToggleBtn.addEventListener('click', () => {
                vrActive = !vrActive;
                if (vrActive) {
                    imageView.style.display = 'none';
                    vrView.style.display = 'block';
                    vrToggleBtn.innerHTML = '<i class="fa-solid fa-image"></i> Şəkil rejiminə keç';
                } else {
                    imageView.style.display = 'block';
                    vrView.style.display = 'none';
                    vrToggleBtn.innerHTML = '<i class="fa-solid fa-cube"></i> 3D VR Turu Başlat';
                }
            });

            // VR mouse dragging mechanics
            vrView.addEventListener('mousedown', (e) => {
                isPanning = true;
                startX = e.clientX;
                vrView.style.cursor = 'grabbing';
            });

            window.addEventListener('mousemove', (e) => {
                if (!isPanning || !vrActive) return;
                const deltaX = e.clientX - startX;
                startX = e.clientX;

                const containerWidth = vrView.offsetWidth;
                const shiftPercent = (deltaX / containerWidth) * 100;
                currentTranslate += shiftPercent * 1.8; // Drag sensitivity multiplier

                // Boundaries constraints (canvas width is 250%, container is 100%. Shifting range: 0% to -150%)
                if (currentTranslate > 0) currentTranslate = 0;
                if (currentTranslate < -150) currentTranslate = -150;

                vrCanvas.style.transform = `translateX(${currentTranslate}%)`;
            });

            window.addEventListener('mouseup', () => {
                isPanning = false;
                vrView.style.cursor = 'grab';
            });

            // Touch events for mobile panning
            vrView.addEventListener('touchstart', (e) => {
                isPanning = true;
                startX = e.touches[0].clientX;
            });

            vrView.addEventListener('touchmove', (e) => {
                if (!isPanning || !vrActive) return;
                const deltaX = e.touches[0].clientX - startX;
                startX = e.touches[0].clientX;

                const containerWidth = vrView.offsetWidth;
                const shiftPercent = (deltaX / containerWidth) * 100;
                currentTranslate += shiftPercent * 1.8;

                if (currentTranslate > 0) currentTranslate = 0;
                if (currentTranslate < -150) currentTranslate = -150;

                vrCanvas.style.transform = `translateX(${currentTranslate}%)`;
            });

            vrView.addEventListener('touchend', () => {
                isPanning = false;
            });
        }

        // Add action on interest button inside modal
        document.getElementById('modal-interest-btn').addEventListener('click', () => {
            projectDetailsModal.classList.remove('show');
            document.body.style.overflow = '';
            
            // Focus on form and prefill
            const msgTextArea = document.getElementById('form-message');
            if (msgTextArea) {
                msgTextArea.value = `Salam, Saytınızda yerləşən "${data.title}" layihəsi ilə yaxından maraqlandım. Bənzər bir layihə haqqında müzakirə etmək istəyirəm.`;
            }
            
            const contactSection = document.getElementById('contact');
            if (contactSection) {
                contactSection.scrollIntoView({ behavior: 'smooth' });
                setTimeout(() => {
                    const nameInput = document.getElementById('form-name');
                    if (nameInput) nameInput.focus();
                }, 800);
            }
        });
    };

    const closeProjectModal = () => {
        projectDetailsModal.classList.remove('show');
        if (!mobileDrawer.classList.contains('open')) {
            document.body.style.overflow = '';
        }
    };

    viewProjectButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const projectId = btn.getAttribute('data-project');
            openProjectModal(projectId);
        });
    });

    closeProjectModalBtn.addEventListener('click', closeProjectModal);
    
    // Close modal on clicking outside the content box
    projectDetailsModal.addEventListener('click', (e) => {
        if (e.target === projectDetailsModal) {
            closeProjectModal();
        }
    });


    // ==========================================
    // 7. Contact Lead Form Submission
    // ==========================================
    const leadForm = document.getElementById('lead-contact-form');
    const successModal = document.getElementById('success-modal');
    const closeSuccessBtn = document.getElementById('close-success-modal');
    const btnSuccessOk = document.getElementById('btn-success-ok');
    const submitBtn = document.getElementById('form-submit-btn');

    leadForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Visual loading state
        const originalBtnContent = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Göndərilir...';

        // Mock ajax submission delay (1.5s)
        setTimeout(() => {
            // Restore button
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnContent;
            
            // Show Success Notification Modal
            successModal.classList.add('show');
            document.body.style.overflow = 'hidden';
            
            // Reset lead form fields
            leadForm.reset();
        }, 1500);
    });

    const closeSuccessModal = () => {
        successModal.classList.remove('show');
        if (!mobileDrawer.classList.contains('open') && !projectDetailsModal.classList.contains('show')) {
            document.body.style.overflow = '';
        }
    };

    closeSuccessBtn.addEventListener('click', closeSuccessModal);
    btnSuccessOk.addEventListener('click', closeSuccessModal);
    successModal.addEventListener('click', (e) => {
        if (e.target === successModal) {
            closeSuccessModal();
        }
    });


    // ==========================================
    // 8. Scroll To Top Button Behaviour
    // ==========================================
    const scrollTopBtn = document.getElementById('scroll-to-top-btn');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 400) {
            scrollTopBtn.classList.add('show');
        } else {
            scrollTopBtn.classList.remove('show');
        }
    });

    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });


    // ==========================================
    // 9. Language Switcher Simulation
    // ==========================================
    const azBtn = document.getElementById('lang-az');
    const ruBtn = document.getElementById('lang-ru');

    const switchLanguage = (lang) => {
        if (lang === 'az') {
            azBtn.classList.add('active');
            ruBtn.classList.remove('active');
            // Mock alert for show simulation
            console.log("Language switched to Azerbaijani.");
        } else {
            ruBtn.classList.add('active');
            azBtn.classList.remove('active');
            console.log("Language switched to Russian.");
            
            // Simple mockup to inform client that localization will be loaded dynamically
            const activeSuccessMsg = document.getElementById('success-msg');
            activeSuccessMsg.textContent = "Ваша заявка принята. Наш менеджер свяжется с вами в ближайшее время.";
            
            const submitText = document.getElementById('form-submit-btn');
            submitText.innerHTML = 'Отправить <i class="fa-solid fa-paper-plane"></i>';
        }
    };

    azBtn.addEventListener('click', () => switchLanguage('az'));
    ruBtn.addEventListener('click', () => switchLanguage('ru'));

    // ==========================================
    // 9a. Dropdown Submenu Interactivity (Scroll-filters, highlights, custom modals)
    // ==========================================
    
    // 1. Portfolio Filter Trigger via Header Submenu
    const portfolioSublinks = document.querySelectorAll('[data-portfolio-filter]');
    portfolioSublinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const filterValue = link.getAttribute('data-portfolio-filter');
            
            // Scroll smoothly to portfolio section
            const portfolioSec = document.getElementById('portfolio');
            if (portfolioSec) {
                portfolioSec.scrollIntoView({ behavior: 'smooth' });
            }
            
            // Programmatically trigger the matching portfolio filter button click
            const filterBtn = document.querySelector(`.filter-btn[data-filter="${filterValue}"]`);
            if (filterBtn) {
                setTimeout(() => {
                    filterBtn.click();
                }, 600); // Trigger slightly after scroll starts
            }
        });
    });

    // 2. Services Card Selection & Scroll
    const servicesSublinks = document.querySelectorAll('[data-service-select]');
    servicesSublinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const serviceKey = link.getAttribute('data-service-select');
            
            // Scroll to services section
            const servicesSec = document.getElementById('services');
            if (servicesSec) {
                servicesSec.scrollIntoView({ behavior: 'smooth' });
            }
            
            // Programmatically select the service in dashboard
            setTimeout(() => {
                selectService(serviceKey, true);
            }, 600);
        });
    });

    // 3. Leadership Modal Trigger
    const teamTrigger = document.getElementById('nav-team-trigger');
    if (teamTrigger) {
        teamTrigger.addEventListener('click', (e) => {
            e.preventDefault();
            
            projectModalBody.innerHTML = `
                <div class="modal-project-header">
                    <span class="modal-project-tag">ŞİRKƏT RƏHBƏRLİYİ</span>
                    <h3 class="modal-project-title">Regional Premium İnşaat İdarə Heyəti</h3>
                </div>
                <p class="modal-project-desc">Biz tikinti və dizayn sektorunda peşəkar, dürüst və innovativ yanaşmalarımızla premium fərq yaradırıq. Layihələrimizin arxasında dayanan idarəedici komandamızla tanış olun.</p>
                
                <div class="modal-team-grid">
                    <div class="modal-team-card">
                        <div class="modal-team-avatar"><i class="fa-solid fa-user-tie"></i></div>
                        <h4 class="modal-team-name">Zaur Əliyev</h4>
                        <p class="modal-team-role">Baş Direktor & Təsisçi</p>
                    </div>
                    <div class="modal-team-card">
                        <div class="modal-team-avatar"><i class="fa-solid fa-compass-drafting"></i></div>
                        <h4 class="modal-team-name">Aynur Qasımova</h4>
                        <p class="modal-team-role">Baş İnteryer Dizayner</p>
                    </div>
                    <div class="modal-team-card">
                        <div class="modal-team-avatar"><i class="fa-solid fa-helmet-safety"></i></div>
                        <h4 class="modal-team-name">Nurlan Məmmədov</h4>
                        <p class="modal-team-role">Tikinti Departamentinin Rəhbəri</p>
                    </div>
                </div>
                
                <div style="border-top: 1px solid var(--border-color); padding-top: 20px; display: flex; gap: 12px; justify-content: flex-end;">
                    <button class="btn btn-outline" onclick="document.getElementById('close-project-modal').click();">Bağla</button>
                    <a href="#contact" class="btn btn-primary" onclick="document.getElementById('close-project-modal').click();">Əlaqəyə Keç</a>
                </div>
            `;
            
            projectDetailsModal.classList.add('show');
            document.body.style.overflow = 'hidden';
        });
    }

    // 4. Careers Modal Trigger
    const careerTrigger = document.getElementById('nav-career-trigger');
    if (careerTrigger) {
        careerTrigger.addEventListener('click', (e) => {
            e.preventDefault();
            
            projectModalBody.innerHTML = `
                <div class="modal-project-header">
                    <span class="modal-project-tag">KARYERA VƏ VAKANSİYALAR</span>
                    <h3 class="modal-project-title">Komandamıza Qoşulun</h3>
                </div>
                <p class="modal-project-desc">Regional Premium İnşaat daim inkişaf edən komandasına yeni peşəkarlar axtarır. Aşağıdakı aktiv vakansiyalarımızla tanış ola və müraciət edə bilərsiniz.</p>
                
                <div class="modal-career-list">
                    <div class="modal-career-card">
                        <div>
                            <h4 class="modal-career-title">Baş İnteryer Dizayner</h4>
                            <p class="modal-career-req">Tələb: 3+ il iş təcrübəsi, 3ds Max / Corona Renderer bilikləri.</p>
                        </div>
                        <button class="btn btn-primary btn-apply-vacancy" data-vacancy="İnteryer Dizayner" style="padding: 8px 16px; font-size: 0.8rem;">Müraciət et</button>
                    </div>
                    <div class="modal-career-card">
                        <div>
                            <h4 class="modal-career-title">Tikinti Mühəndisi (Prorab)</h4>
                            <p class="modal-career-req">Tələb: Sahədə 5+ il təcrübə, layihələrin və işçi qüvvəsinin idarə edilməsi.</p>
                        </div>
                        <button class="btn btn-primary btn-apply-vacancy" data-vacancy="Tikinti Mühəndisi" style="padding: 8px 16px; font-size: 0.8rem;">Müraciət et</button>
                    </div>
                </div>
                
                <div style="border-top: 1px solid var(--border-color); padding-top: 20px; display: flex; gap: 12px; justify-content: flex-end;">
                    <button class="btn btn-outline" onclick="document.getElementById('close-project-modal').click();">Bağla</button>
                </div>
            `;
            
            projectDetailsModal.classList.add('show');
            document.body.style.overflow = 'hidden';

            // Bind click handlers for dynamic Apply buttons
            const applyButtons = document.querySelectorAll('.btn-apply-vacancy');
            applyButtons.forEach(btn => {
                btn.addEventListener('click', () => {
                    const vacancyName = btn.getAttribute('data-vacancy');
                    
                    // Close Modal
                    projectDetailsModal.classList.remove('show');
                    document.body.style.overflow = '';
                    
                    // Autofill Form and scroll
                    const msgTextArea = document.getElementById('form-message');
                    if (msgTextArea) {
                        msgTextArea.value = `Salam, Saytınızda yerləşən "${vacancyName}" vakansiyası üzrə karyera qurmaq üçün müraciət edirəm. Öz CV və portfoliomu sizə təqdim etmək istəyirəm.`;
                    }
                    
                    const contactSection = document.getElementById('contact');
                    if (contactSection) {
                        contactSection.scrollIntoView({ behavior: 'smooth' });
                        setTimeout(() => {
                            const nameInput = document.getElementById('form-name');
                            if (nameInput) nameInput.focus();
                        }, 800);
                    }
                });
            });
        });
    }

    // ==========================================
    // 9b. Dynamic Services Showcase & Mobile Navigation Accordions
    // ==========================================
    
    // Services Database
    const servicesDatabase = {
        tikinti: {
            title: "Premium Tikinti",
            iconClass: "fa-trowel-bricks",
            image: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=800&q=80",
            projects: "150+",
            guarantee: "5 il zəmanət",
            desc: "Fərdi yaşayış evlərinin, modern kotteclərin, premium villaların və biznes obyektlərinin dövlət tikinti normativlərinə tam uyğun şəkildə inşası. Yüksək seysmik davamlılıq, dəmir-beton monolit konstruksiyalar və mükəmməl termo-izolyasiya ilə zəmanətli tikinti xidməti təqdim edirik.",
            checklist: [
                "Topoqrafik planlama və geoloji torpaq analizləri",
                "Memarlıq və konstruksiya layihələrinin rəsmi təsdiqi",
                "Bünövrə və karkas işləri (yüksək markalı monolit sementlər)",
                "Premium fasad izolyasiyası və müasir xarici üzlüklər",
                "Qabaqcıl daxili mühəndislik və havalandırma alt-yapısı"
            ],
            timeline: [
                { num: "01", title: "Layihə & İcazə", desc: "Memarlıq və eskiz layihələrinin təsdiqi, rəsmi icazələrin alınması." },
                { num: "02", title: "Təməl İşləri", desc: "Ərazinin qazılması, izolyasiya və bünövrə betonunun tökülməsi." },
                { num: "03", title: "Karkas & Hörgü", desc: "Dəmir-beton monolit karkasın və xarici/daxili divarların hörülməsi." },
                { num: "04", title: "Dam & Fasad", desc: "Su izolyasiyalı damın və ventilyasiyalı lüks fasadın işlənməsi." },
                { num: "05", title: "Təhvil", desc: "Dövlət reyestri üçün tam sənədləşmə və açar təhvil." }
            ]
        },
        dizayn: {
            title: "İnteryer Dizayn",
            iconClass: "fa-compass-drafting",
            image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80",
            projects: "210+",
            guarantee: "Müəllif nəzarəti",
            desc: "Zövqünüzü və sosial statusunuzu əks etdirən fərdi, eksklüziv interyer layihələrinin hazırlanması. Minimalist, neoklassik, lüks modern və ya loft üslublarında funksional və estetik məkanlar layihələndiririk.",
            checklist: [
                "Tam fotorealistik 3D interyer vizuallaşdırılması",
                "Erqonomik mebel yerləşmə planları və divar açılışları",
                "Elektrik nöqtələri, işıqlandırma ssenariləri və sxemlər",
                "Santexnika nöqtələri, kafel-metlax döşəmə cizgiləri",
                "Material pasportu və layihəyə uyğun mebel-dekor spesifikasiyası"
            ],
            timeline: [
                { num: "01", title: "Brifinq", desc: "Müştəri ilə ətraflı sorğu, zövqlərin və büdcənin müəyyənləşdirilməsi." },
                { num: "02", title: "Ölçü & Plan", desc: "Sahənin lazerlə dəqiq ölçülməsi və 3 fərqli yerləşmə planı." },
                { num: "03", title: "3D Vizual", desc: "Hər otağın premium keyfiyyətdə üçölçülü fotorealistik görüntüləri." },
                { num: "04", title: "İşçi Cizgilər", desc: "Ustalara təhvil veriləcək bütün texniki və detallı çertyojlar." },
                { num: "05", title: "Nəzarət", desc: "Mağazalarda material seçimində müşayiət və sahədə müəllif nəzarəti." }
            ]
        },
        temir: {
            title: "Açar Təslim Təmir",
            iconClass: "fa-hammer",
            image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80",
            projects: "340+",
            guarantee: "3 il zəmanət",
            desc: "Avropa standartlarına tam uyğun olaraq mənzil və obyektlərin yüksək keyfiyyətli təmiri. Təcrübəli ustalarımız dizayn layihəsindəki hər bir detalı 100% dəqiqliklə gerçəkləşdirir, vaxtınıza və büdcənizə qənaət edir.",
            checklist: [
                "Daxili yenidənplanlama və arakəsmə söküntü işləri",
                "Gizli kollektorlu santexnika və odadavamlı elektrik kabelləri",
                "Yüksək keyfiyyətli ekoloji suvaq və rəngsazlıq işləri",
                "Lüks İtalyan kafel-metlaxı və 33-cü sinif laminat/parket",
                "Rəsmi zəmanət müqaviləsi və post-inşaat təmizliyi"
            ],
            timeline: [
                { num: "01", title: "Söküntü & Hazırlıq", desc: "Köhnə örtüklərin sökülməsi, zibillərin daşınması və divarların sıfırlanması." },
                { num: "02", title: "Kommunikasiya", desc: "Elektrik, santexnika, isitmə və internet xətlərinin çəkilməsi." },
                { num: "03", title: "Suvaq & Şap", desc: "Divarların mayakla suvanması, döşəmənin özüaxan şapla düzləşdirilməsi." },
                { num: "04", title: "Dekorativ İşlər", desc: "Asma tavanlar, divar kağızları, rəngləmə və kafel-metlax döşənməsi." },
                { num: "05", title: "Təmizlik & Təhvil", desc: "Peşəkar cihazlarla təmizlik işləri və açarların müştəriyə təhvili." }
            ]
        },
        memarliq: {
            title: "Memarlıq - Layihə",
            iconClass: "fa-pen-ruler",
            image: "https://images.unsplash.com/photo-1503387762-592ded58c45a?auto=format&fit=crop&w=800&q=80",
            projects: "90+",
            guarantee: "Dövlət təsdiqli",
            desc: "Modern memarlıq üslubunda ekoloji, enerjiyə qənaət edən və zərif villaların layihələndirilməsi. Binanın günəş düşmə bucağı, külək istiqaməti və relyefi nəzərə alınmaqla mükəmməl memarlıq cizgiləri hazırlayırıq.",
            checklist: [
                "Eskiz layihəsi (Dövlət Şəhərsalma və Memarlıq Komitəsi üçün)",
                "Konstruktiv hesabat (təməl, sütun, aşırımlar, monolit örtüklər)",
                "Landşaft və baş plan (ərazinin abadlaşdırılması və suvarma)",
                "Ventilyasiya olunan fasad konseptləri və gecə işıqlandırması",
                "Material miqdarı hesabatı (detallı material smetası)"
            ],
            timeline: [
                { num: "01", title: "Geodeziya", desc: "Torpağın geodeziyası, relyef xəritəsinin çıxarılması və analizlər." },
                { num: "02", title: "Eksteryer Konsept", desc: "Binanın həcmi, forması və eksteryer üslubunun (render) yaradılması." },
                { num: "03", title: "Eskiz Layihə", desc: "Mərtəbə planları, kəsiklər, fasadlar və icazə sənədlərinin yığılması." },
                { num: "04", title: "Konstruktiv İşlər", desc: "Binanın dəmir-beton yükdaşıyan hissələrinin mühəndis hesabatları." },
                { num: "05", title: "Təhvil", desc: "Tikintiyə tam hazır layihə qovluğunun müştəriyə təhvil verilməsi." }
            ]
        },
        mebel: {
            title: "Mebel İstehsalı",
            iconClass: "fa-couch",
            image: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=80",
            projects: "280+",
            guarantee: "2 il zəmanət",
            desc: "Öz sexlərimizdə lüks italyan panelləri və Avstriyanın premium Blum furniturlarından istifadə edərək eksklüziv mebellərin hazırlanması. Hər bir mebel sizin evinizin dizayn üslubuna və dəqiq ölçülərinə uyğunlaşdırılır.",
            checklist: [
                "Fərdi dizaynlı mətbəx mebelləri və qarderob otaqları",
                "Qonaq otağı dolabları, lüks yataq otağı və uşaq otağı mebelləri",
                "Lazerlə 3D ölçülərin çıxarılması və mebel cizgilərinin vizualı",
                "Ekoloji MDF boya, təbii şpon və mərmər tezgah seçimləri",
                "Səssiz vakuumlu rels və gizli sensorlu işıqlandırma sistemləri"
            ],
            timeline: [
                { num: "01", title: "Texniki Ölçü", desc: "Lazer cihazları ilə divar bucaqlarının və əyriliklərinin təyin edilməsi." },
                { num: "02", title: "3D Modelləşdirmə", desc: "Mebelin daxili rəflərinin və fasad rənglərinin vizual razılaşdırılması." },
                { num: "03", title: "Kəsim & Hazırlıq", desc: "Xarici dəzgahlarda milimetrik dəqiqliklə kəsim və kənarların kəsikləri." },
                { num: "04", title: "Boya Fazası", desc: "Tozsuz xüsusi kameralarda italyan boyaları ilə cilalama və rənglənmə." },
                { num: "05", title: "Montaj", desc: "Ustalarımız tərəfindən səssiz, təmiz və sürətli quraşdırılma." }
            ]
        },
        perde: {
            title: "Pərdə və Tekstil",
            iconClass: "fa-scroll",
            image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80",
            projects: "180+",
            guarantee: "Yüksək keyfiyyət",
            desc: "İnteryerinizin bütövlüyünü və lüks ab-havasını tamamlayan xüsusi pərdə, tül və tekstil dizaynı. Avropanın aparıcı brendlərinin parça kataloqları ilə birbaşa əməkdaşlıq.",
            checklist: [
                "Dizaynerin zəngin parça kataloqları ilə ünvana gəlməsi",
                "İntellektual (ağıllı evə qoşulan motorlu) pərdə mexanizmləri",
                "Lüks yataq örtükləri, dekorativ yastıqlar və mebel tekstili",
                "İşığa və solmağa davamlı xüsusi astarlı (Blackout) parçalar",
                "Karnizlərin montajı, peşəkar buxarla ütülənmə və asılma"
            ],
            timeline: [
                { num: "01", title: "Ölçü & Parça", desc: "Dizaynerin pəncərə ölçülərini götürməsi və parça seçilməsi." },
                { num: "02", title: "Dizayn Eskizi", desc: "Pərdənin asılma forması, qatların tezliyi və dizaynının təsdiqi." },
                { num: "03", title: "Dərzi Prosesi", desc: "İtalyan avadanlıqları ilə gizli tikiş texnologiyalı peşəkar tikiliş." },
                { num: "04", title: "Mexanizm Montajı", desc: "Profil və ya motorlu karniz sistemlərinin divara/tavana bərkidilməsi." },
                { num: "05", title: "Asılma & Ütü", desc: "Pərdələrin buxarlı generatorla ütülənib yerində mükəmməl asılması." }
            ]
        }
    };

    const serviceCards = document.querySelectorAll('.service-card');

    // Main Service Selection function
    const selectService = (serviceId, scrollIntoView = false) => {
        const data = servicesDatabase[serviceId];
        if (!data) return;

        const detailsPanel = document.getElementById('service-details-panel');
        if (!detailsPanel) return;

        // Update active class on selector cards
        serviceCards.forEach(c => {
            const cardId = c.getAttribute('data-service-id');
            if (cardId === serviceId) {
                c.classList.add('active');
            } else {
                c.classList.remove('active');
            }
        });

        // Inject dynamic content and trigger fadeInUp transition class
        detailsPanel.innerHTML = `
            <div class="service-details-container fade-in-up">
                <div class="service-details-media">
                    <div class="service-details-image" style="background-image: url('${data.image}')"></div>
                    <div class="service-details-stats">
                        <div class="s-stat">
                            <span class="s-stat-num">${data.projects}</span>
                            <span class="s-stat-lbl">Təhvil verilmiş iş</span>
                        </div>
                        <div class="s-stat">
                            <span class="s-stat-num">${data.guarantee.split(' ')[0]} ${data.guarantee.split(' ').slice(1).join(' ') || ''}</span>
                            <span class="s-stat-lbl">Göstərici / Zəmanət</span>
                        </div>
                    </div>
                </div>
                <div class="service-details-content">
                    <div class="service-details-header">
                        <div class="service-details-icon"><i class="fa-solid ${data.iconClass}"></i></div>
                        <div>
                            <span class="service-details-subtitle">XİDMƏT DETALLARI</span>
                            <h3 class="service-details-title">${data.title}</h3>
                        </div>
                    </div>
                    <p class="service-details-desc">${data.desc}</p>
                    
                    <div class="service-details-grid">
                        <div class="service-details-checklist-box">
                            <h4 class="details-section-title"><i class="fa-solid fa-clipboard-check"></i> Xidmətə Nələr Daxildir?</h4>
                            <ul class="details-checklist">
                                ${data.checklist.map(item => `
                                    <li><i class="fa-solid fa-circle-check"></i> <span>${item}</span></li>
                                `).join('')}
                            </ul>
                        </div>
                        
                        <div class="service-details-timeline-box">
                            <h4 class="details-section-title"><i class="fa-solid fa-road"></i> İşin Mərhələləri</h4>
                            <div class="details-timeline">
                                ${data.timeline.map(step => `
                                    <div class="timeline-step">
                                        <span class="step-num">${step.num}. Mərhələ</span>
                                        <h5 class="step-title">${step.title}</h5>
                                        <p class="step-desc">${step.desc}</p>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                    
                    <div class="service-details-actions">
                        <button class="btn btn-primary" id="details-calc-action-btn"><i class="fa-solid fa-calculator"></i> Qiyməti Hesabla</button>
                        <button class="btn btn-outline" id="details-order-action-btn"><i class="fa-solid fa-envelope"></i> Sifariş Et / Əlaqə</button>
                    </div>
                </div>
            </div>
        `;

        // Make details container active and visible
        detailsPanel.classList.add('show');

        // Bind quick action click events inside details panel
        const calcActionBtn = document.getElementById('details-calc-action-btn');
        const orderActionBtn = document.getElementById('details-order-action-btn');

        if (calcActionBtn) {
            calcActionBtn.addEventListener('click', () => {
                const calculatorSec = document.getElementById('calculator');
                let targetServiceKey = serviceId;
                
                if (serviceId === 'memarliq') targetServiceKey = 'dizayn';
                
                if (serviceId === 'mebel' || serviceId === 'perde') {
                    // Mebel and perde scroll to contact form (calc doesn't support them directly)
                    const contactSec = document.getElementById('contact');
                    if (contactSec) {
                        contactSec.scrollIntoView({ behavior: 'smooth' });
                        if (contactServiceSelect) contactServiceSelect.value = (serviceId === 'mebel') ? 'mebel' : 'diger';
                        const msgTextArea = document.getElementById('form-message');
                        if (msgTextArea) msgTextArea.value = `Salam, Mənimlə "${data.title}" xidməti barədə zəhmət olmasa əlaqə saxlayın.`;
                        setTimeout(() => {
                            const nameInput = document.getElementById('form-name');
                            if (nameInput) nameInput.focus();
                        }, 800);
                    }
                } else {
                    if (calculatorSec) calculatorSec.scrollIntoView({ behavior: 'smooth' });
                    const calculatorOption = document.querySelector(`.select-service .calc-option[data-service="${targetServiceKey}"]`);
                    if (calculatorOption) {
                        setTimeout(() => {
                            calculatorOption.click();
                        }, 600);
                    }
                }
            });
        }

        if (orderActionBtn) {
            orderActionBtn.addEventListener('click', () => {
                const contactSec = document.getElementById('contact');
                if (contactSec) {
                    contactSec.scrollIntoView({ behavior: 'smooth' });
                    
                    let formValue = 'diger';
                    if (serviceId === 'tikinti') formValue = 'tikinti';
                    else if (serviceId === 'dizayn') formValue = 'dizayn';
                    else if (serviceId === 'temir') formValue = 'temir';
                    else if (serviceId === 'memarliq') formValue = 'memarliq';
                    else if (serviceId === 'mebel') formValue = 'mebel';
                    
                    if (contactServiceSelect) contactServiceSelect.value = formValue;
                    
                    const msgTextArea = document.getElementById('form-message');
                    if (msgTextArea) {
                        msgTextArea.value = `Salam, Saytınızdakı lüks "${data.title}" xidmətiniz haqqında ətraflı məlumat almaq və layihə müzakirə etmək istəyirəm.`;
                    }
                    
                    setTimeout(() => {
                        const nameInput = document.getElementById('form-name');
                        if (nameInput) nameInput.focus();
                    }, 800);
                }
            });
        }

        // Scroll smoothly to details panel
        if (scrollIntoView) {
            detailsPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    };

    // Bind event listeners for desktop service cards
    serviceCards.forEach(card => {
        const serviceId = card.getAttribute('data-service-id');
        
        const handleCardSelect = (e) => {
            e.preventDefault();
            selectService(serviceId, true);
        };
        
        // Bind to card links
        const link = card.querySelector('.service-link');
        if (link) {
            link.addEventListener('click', handleCardSelect);
        }
        
        // Bind to image and body click
        const img = card.querySelector('.service-image-holder');
        if (img) {
            img.style.cursor = 'pointer';
            img.addEventListener('click', handleCardSelect);
        }
        
        card.addEventListener('click', (e) => {
            // Only trigger if clicking card structure itself, not already processed by link or image
            if (e.target !== link && !link.contains(e.target) && e.target !== img) {
                handleCardSelect(e);
            }
        });
    });

    // Initialize with first service active on page load
    selectService('tikinti', false);

    // ==========================================
    // Mobile Drawer Accordion Submenu Toggles & Actions
    // ==========================================
    const mobileAccordionToggles = document.querySelectorAll('.drawer-accordion-toggle');
    mobileAccordionToggles.forEach(toggle => {
        toggle.addEventListener('click', (e) => {
            e.stopPropagation(); // Avoid nested navigation click propagation
            const accordionItem = toggle.closest('.drawer-item-accordion');
            if (accordionItem) {
                accordionItem.classList.toggle('open');
            }
        });
    });

    // Support opening accordion by tapping the parent link text directly
    const mobileAccordionHeaderLinks = document.querySelectorAll('.drawer-item-accordion > .drawer-accordion-header > .drawer-link');
    mobileAccordionHeaderLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault(); // Prevent direct hash jumps
            const accordionItem = link.closest('.drawer-item-accordion');
            if (accordionItem) {
                accordionItem.classList.toggle('open');
            }
        });
    });

    // Mobile service list link clicks
    const mobileServiceLinks = document.querySelectorAll('[data-mobile-service]');
    mobileServiceLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const serviceKey = link.getAttribute('data-mobile-service');
            closeDrawer();
            
            // Scroll to services
            const servicesSec = document.getElementById('services');
            if (servicesSec) {
                servicesSec.scrollIntoView({ behavior: 'smooth' });
            }
            
            // Programmatically select service in dashboard
            setTimeout(() => {
                selectService(serviceKey, true);
            }, 600);
        });
    });

    // Mobile portfolio filter link clicks
    const mobilePortfolioLinks = document.querySelectorAll('[data-mobile-portfolio]');
    mobilePortfolioLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const filterValue = link.getAttribute('data-mobile-portfolio');
            closeDrawer();
            
            // Scroll to portfolio
            const portfolioSec = document.getElementById('portfolio');
            if (portfolioSec) {
                portfolioSec.scrollIntoView({ behavior: 'smooth' });
            }
            
            // Trigger filter button click
            const filterBtn = document.querySelector(`.filter-btn[data-filter="${filterValue}"]`);
            if (filterBtn) {
                setTimeout(() => {
                    filterBtn.click();
                }, 600);
            }
        });
    });

    // Mobile drawer team and career triggers
    const mobileTeamTrigger = document.getElementById('mobile-team-trigger');
    if (mobileTeamTrigger) {
        mobileTeamTrigger.addEventListener('click', (e) => {
            e.preventDefault();
            closeDrawer();
            const desktopTrigger = document.getElementById('nav-team-trigger');
            if (desktopTrigger) desktopTrigger.click();
        });
    }

    const mobileCareerTrigger = document.getElementById('mobile-career-trigger');
    if (mobileCareerTrigger) {
        mobileCareerTrigger.addEventListener('click', (e) => {
            e.preventDefault();
            closeDrawer();
            const desktopTrigger = document.getElementById('nav-career-trigger');
            if (desktopTrigger) desktopTrigger.click();
        });
    }

    // ==========================================
    // 10. Scroll Reveal Animations (Intersection Observer)
    // ==========================================
    const revealElements = document.querySelectorAll('.reveal-element');

    const revealObserverOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-active');
                observer.unobserve(entry.target); // Animate only once
            }
        });
    }, revealObserverOptions);

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

});
