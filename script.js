// CARRUSSEL 3D PURA (APENAS IMAGENS)
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => t === 1 ? 1 : 1 - Math.pow(2, -10 * t)
,
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    mouseMultiplier: 1,
    smoothTouch: false,
    touchMultiplier: 2,
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}

requestAnimationFrame(raf);

// Integração com seus links âncora existentes
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        lenis.scrollTo(this.getAttribute('href'));
    });
});function initPure3DCarousel() {
    const carouselContainer = document.querySelector('.carousel-3d-container');
    if (!carouselContainer) return;
    
    const track = carouselContainer.querySelector('.carousel-3d-track');
    const items = Array.from(carouselContainer.querySelectorAll('.carousel-3d-item'));
    const prevBtn = carouselContainer.querySelector('.carousel-3d-prev-minimal');
    const nextBtn = carouselContainer.querySelector('.carousel-3d-next-minimal');
    const indicators = Array.from(carouselContainer.querySelectorAll('.floating-indicator'));
    
    let currentIndex = 2; // Começa no item central
    let isDragging = false;
    let startPos = 0;
    let currentTranslate = 0;
    let autoRotateInterval = null;
    let isAutoRotating = false;
    
    // Inicializa os índices
    items.forEach((item, index) => {
        item.setAttribute('data-index', index);
    });
    
    // Atualiza a exibição
    function updateDisplay() {
        // Atualiza indicadores
        indicators.forEach((indicator, index) => {
            indicator.classList.toggle('active', index === currentIndex);
        });
    }
    
    // Move para um índice específico
    function goToIndex(index) {
        if (index < 0) index = items.length - 1;
        if (index >= items.length) index = 0;
        
        currentIndex = index;
        
        // Atualiza as posições dos itens com animação suave
        items.forEach((item, i) => {
            let transform = '';
            let zIndex = '1';
            let filter = 'brightness(0.7)';
            
            if (i === currentIndex) {
                transform = 'translateX(0) rotateY(0deg) scale(1)';
                zIndex = '5';
                filter = 'brightness(1)';
            } else if (i === (currentIndex - 1 + items.length) % items.length) {
                transform = 'translateX(-225px) rotateY(15deg) scale(0.95)';
                zIndex = '2';
                filter = 'brightness(0.8)';
            } else if (i === (currentIndex - 2 + items.length) % items.length) {
                transform = 'translateX(-450px) rotateY(30deg) scale(0.9)';
                zIndex = '1';
                filter = 'brightness(0.7)';
            } else if (i === (currentIndex + 1) % items.length) {
                transform = 'translateX(225px) rotateY(-15deg) scale(0.95)';
                zIndex = '2';
                filter = 'brightness(0.8)';
            } else if (i === (currentIndex + 2) % items.length) {
                transform = 'translateX(450px) rotateY(-30deg) scale(0.9)';
                zIndex = '1';
                filter = 'brightness(0.7)';
            }
            
            // Aplica as transformações com transição suave
            item.style.transition = 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
            item.style.transform = transform;
            item.style.zIndex = zIndex;
            item.style.filter = filter;
            
            // Destaque especial para o item central
            if (i === currentIndex) {
                item.querySelector('.carousel-3d-card img').style.boxShadow = '0 35px 70px rgba(0, 0, 0, 0.5)';
            } else {
                item.querySelector('.carousel-3d-card img').style.boxShadow = '0 25px 50px rgba(0, 0, 0, 0.4)';
            }
        });
        
        updateDisplay();
    }
    
    // Eventos de arraste
    function startDrag(e) {
        if (e.type === 'touchstart') {
            startPos = e.touches[0].clientX;
        } else {
            startPos = e.clientX;
            e.preventDefault();
        }
        
        isDragging = true;
        track.style.cursor = 'grabbing';
        
        // Pausa o auto-rotate durante o arraste
        stopAutoRotate();
    }
    
    function drag(e) {
        if (!isDragging) return;
        
        let currentPos;
        if (e.type === 'touchmove') {
            currentPos = e.touches[0].clientX;
        } else {
            currentPos = e.clientX;
            e.preventDefault();
        }
        
        currentTranslate = currentPos - startPos;
        
        // Limita o arrasto
        const maxDrag = 80;
        if (currentTranslate > maxDrag) currentTranslate = maxDrag;
        if (currentTranslate < -maxDrag) currentTranslate = -maxDrag;
        
        // Feedback visual durante o arraste
        items.forEach((item, i) => {
            if (i === currentIndex) {
                let rotateY = (currentTranslate / maxDrag) * 5; // Pequena rotação baseada no arraste
                item.style.transform = `translateX(${currentTranslate}px) rotateY(${rotateY}deg) scale(1)`;
            }
        });
    }
    
    function endDrag() {
        if (!isDragging) return;
        
        isDragging = false;
        track.style.cursor = 'grab';
        
        // Determina a direção do arraste
        if (currentTranslate > 40) {
            goToIndex(currentIndex - 1);
        } else if (currentTranslate < -40) {
            goToIndex(currentIndex + 1);
        } else {
            // Volta para a posição original se o arraste foi pequeno
            goToIndex(currentIndex);
        }
        
        currentTranslate = 0;
        
        // Reinicia o auto-rotate após 3 segundos
        setTimeout(startAutoRotate, 3000);
    }
    
    // Eventos dos botões
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            stopAutoRotate();
            goToIndex(currentIndex - 1);
            setTimeout(startAutoRotate, 3000);
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            stopAutoRotate();
            goToIndex(currentIndex + 1);
            setTimeout(startAutoRotate, 3000);
        });
    }
    
    // Eventos dos indicadores
    indicators.forEach((indicator, index) => {
        indicator.addEventListener('click', () => {
            stopAutoRotate();
            goToIndex(index);
            setTimeout(startAutoRotate, 3000);
        });
    });
    
    // Navegação por teclado
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') {
            stopAutoRotate();
            goToIndex(currentIndex - 1);
            setTimeout(startAutoRotate, 3000);
        } else if (e.key === 'ArrowRight') {
            stopAutoRotate();
            goToIndex(currentIndex + 1);
            setTimeout(startAutoRotate, 3000);
        }
    });
    
    // Controles de arraste
    track.addEventListener('mousedown', startDrag);
    track.addEventListener('touchstart', startDrag);
    track.addEventListener('mousemove', drag);
    track.addEventListener('touchmove', drag);
    track.addEventListener('mouseup', endDrag);
    track.addEventListener('mouseleave', endDrag);
    track.addEventListener('touchend', endDrag);
    
    // AUTO-ROTATE (LOOPING INFINITO)
    function startAutoRotate() {
        if (isAutoRotating) return;
        
        isAutoRotating = true;
        autoRotateInterval = setInterval(() => {
            goToIndex(currentIndex + 1);
        }, 4000); // Muda a cada 4 segundos
    }
    
    function stopAutoRotate() {
        if (autoRotateInterval) {
            clearInterval(autoRotateInterval);
            autoRotateInterval = null;
        }
        isAutoRotating = false;
    }
    
    // Inicia o carrossel
    goToIndex(currentIndex);
    
    // Inicia o auto-rotate após 2 segundos
    setTimeout(startAutoRotate, 2000);
    
    // Pausa o auto-rotate quando o mouse está sobre o carrossel
    carouselContainer.addEventListener('mouseenter', stopAutoRotate);
    carouselContainer.addEventListener('mouseleave', () => {
        setTimeout(startAutoRotate, 1000);
    });
    
    // Responsividade
    function updateCarouselSizes() {
        const width = window.innerWidth;
        let translateAmount, rotateAmount;
        
        if (width >= 1400) {
            translateAmount = 225;
            rotateAmount = 15;
        } else if (width >= 1200) {
            translateAmount = 160;
            rotateAmount = 15;
        } else if (width >= 768) {
            translateAmount = 100;
            rotateAmount = 15;
        } else if (width >= 480) {
            translateAmount = 80;
            rotateAmount = 15;
        } else {
            translateAmount = 60;
            rotateAmount = 15;
        }
        
        // Atualiza as transformações com base no tamanho da tela
        if (!isDragging) {
            items.forEach((item, i) => {
                let transform = '';
                let zIndex = '1';
                let filter = 'brightness(0.7)';
                
                if (i === currentIndex) {
                    transform = 'translateX(0) rotateY(0deg) scale(1)';
                    zIndex = '5';
                    filter = 'brightness(1)';
                } else if (i === (currentIndex - 1 + items.length) % items.length) {
                    transform = `translateX(-${translateAmount}px) rotateY(${rotateAmount}deg) scale(0.95)`;
                    zIndex = '2';
                    filter = 'brightness(0.8)';
                } else if (i === (currentIndex - 2 + items.length) % items.length) {
                    transform = `translateX(-${translateAmount * 2}px) rotateY(${rotateAmount * 2}deg) scale(0.9)`;
                    zIndex = '1';
                    filter = 'brightness(0.7)';
                } else if (i === (currentIndex + 1) % items.length) {
                    transform = `translateX(${translateAmount}px) rotateY(-${rotateAmount}deg) scale(0.95)`;
                    zIndex = '2';
                    filter = 'brightness(0.8)';
                } else if (i === (currentIndex + 2) % items.length) {
                    transform = `translateX(${translateAmount * 2}px) rotateY(-${rotateAmount * 2}deg) scale(0.9)`;
                    zIndex = '1';
                    filter = 'brightness(0.7)';
                }
                
                item.style.transform = transform;
                item.style.zIndex = zIndex;
                item.style.filter = filter;
            });
        }
    }
    
    window.addEventListener('resize', updateCarouselSizes);
    updateCarouselSizes();
}

// CARREGAR E CONTROLAR VÍDEO DO YOUTUBE - VERSÃO OTIMIZADA
function initYouTubeVideo() {
    const youtubeContainers = document.querySelectorAll('.youtube-container');
    
    // Carrega a API do YouTube apenas uma vez
    let youtubeAPILoaded = false;
    
    function loadYouTubeAPI() {
        if (!window.YT && !youtubeAPILoaded) {
            const tag = document.createElement('script');
            tag.src = "https://www.youtube.com/iframe_api";
            const firstScriptTag = document.getElementsByTagName('script')[0];
            firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
            youtubeAPILoaded = true;
        }
    }
    
    youtubeContainers.forEach(container => {
        const videoId = container.getAttribute('data-video-id');
        if (!videoId) return;
        
        // Carregar thumbnail
        const thumbnail = container.querySelector('.thumbnail-image');
        if (thumbnail) {
            thumbnail.src = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
            thumbnail.onerror = function() {
                this.src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
            };
        }
        
        // Elementos
        const thumbnailContainer = container.querySelector('.youtube-thumbnail');
        const playButton = container.querySelector('.youtube-play-button');
        const iframeContainer = container.querySelector('.youtube-iframe-container');
        let player = null;
        let hasInteracted = false;
        
        // Função para carregar o iframe
        function loadYouTubeIframe() {
            if (player || hasInteracted) return;
            
            hasInteracted = true;
            
            // Criar iframe
            const iframe = document.createElement('iframe');
            iframe.src = `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&autoplay=1&mute=0&playsinline=1&enablejsapi=1&controls=1&showinfo=0&origin=${window.location.origin}`;
            iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
            iframe.allowFullscreen = true;
            iframe.title = "YouTube video player";
            iframe.loading = "lazy";
            iframe.className = "youtube-iframe";
            
            // Limpa o container e adiciona o iframe
            iframeContainer.innerHTML = '';
            iframeContainer.appendChild(iframe);
            
            // Oculta a thumbnail
            thumbnailContainer.classList.add('hidden');
            
            // Carrega a API
            loadYouTubeAPI();
            
            // Configura o player quando a API estiver pronta
            if (window.YT) {
                setupPlayer(iframe);
            } else {
                window.onYouTubeIframeAPIReady = function() {
                    setupPlayer(iframe);
                };
            }
        }
        
        function setupPlayer(iframe) {
            player = new YT.Player(iframe, {
                events: {
                    'onReady': onPlayerReady,
                    'onStateChange': onPlayerStateChange
                }
            });
        }
        
        // Quando o player está pronto
        function onPlayerReady(event) {
            // Remove qualquer listener de observer
            if (observer) {
                observer.unobserve(container);
            }
        }
        
        // Monitorar estado do player
        function onPlayerStateChange(event) {
            if (event.data === YT.PlayerState.PLAYING) {
                thumbnailContainer.classList.add('hidden');
            }
        }
        
        // Evento de clique no botão de play
        if (playButton) {
            playButton.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                loadYouTubeIframe();
            });
        }
        
        // Evento de clique na thumbnail
        if (thumbnailContainer) {
            thumbnailContainer.addEventListener('click', function(e) {
                if (!playButton || (e.target !== playButton && !playButton.contains(e.target))) {
                    loadYouTubeIframe();
                }
            });
            
            // Evento de teclado para acessibilidade
            thumbnailContainer.addEventListener('keydown', function(e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    loadYouTubeIframe();
                }
            });
        }
        
        // Carregar automaticamente quando a seção estiver visível
        let observer = null;
        const shouldAutoLoad = container.hasAttribute('data-autoload');
        
        if (shouldAutoLoad) {
            observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting && !player && !hasInteracted) {
                        // Aguarda 1.5 segundos antes de carregar automaticamente
                        setTimeout(() => {
                            if (!player && !hasInteracted && entry.isIntersecting) {
                                loadYouTubeIframe();
                            }
                        }, 1500);
                    }
                });
            }, { 
                threshold: 0.5,
                rootMargin: '100px'
            });
            
            observer.observe(container);
        }
        
        // Adiciona tabindex para acessibilidade
        if (thumbnailContainer) {
            thumbnailContainer.setAttribute('tabindex', '0');
            thumbnailContainer.setAttribute('role', 'button');
            thumbnailContainer.setAttribute('aria-label', 'Reproduzir vídeo');
        }
    });
}

// EFEITO CASCATA NA ROLAGEM
function initCascadeEffect() {
    const cascadeItems = document.querySelectorAll('.cascade-item');
    
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = entry.target.dataset.delay || 0;
                
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, delay);
                
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    cascadeItems.forEach((item, index) => {
        const section = item.closest('section');
        if (section) {
            const itemsInSection = section.querySelectorAll('.cascade-item');
            const itemIndex = Array.from(itemsInSection).indexOf(item);
            item.dataset.delay = itemIndex * 100;
        }
        observer.observe(item);
    });
}

// HEADER COM SCROLL
function initHeaderScroll() {
    const header = document.querySelector('.lucca-header');
    if (!header) return;
    
    let lastScroll = 0;
    let ticking = false;
    
    function updateHeader() {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll <= 0) {
            header.style.transform = 'translateY(0)';
            header.classList.remove('hidden');
        } else if (currentScroll > lastScroll && currentScroll > 100) {
            header.style.transform = 'translateY(-100%)';
            header.classList.add('hidden');
        } else {
            header.style.transform = 'translateY(0)';
            header.classList.remove('hidden');
        }
        
        lastScroll = currentScroll;
        ticking = false;
    }
    
    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(updateHeader);
            ticking = true;
        }
    }, { passive: true });
}

// SEÇÃO EXPANDÍVEL
function initExpandableSection() {
    const compareHeader = document.getElementById('compareHeader');
    const compareContent = document.getElementById('compareContent');
    
    if (!compareHeader || !compareContent) return;
    
    compareHeader.addEventListener('click', function() {
        this.classList.toggle('active');
        compareContent.classList.toggle('visible');
        
        if (compareContent.classList.contains('visible')) {
            const compareItems = compareContent.querySelectorAll('.cascade-item');
            compareItems.forEach((item, index) => {
                setTimeout(() => {
                    item.classList.add('visible');
                }, index * 100);
            });
        }
    });
}

// ALTERNAR TEMA
function initThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    if (!themeToggle) return;
    
    const savedTheme = localStorage.getItem('lucca-theme');
    
    // Tema claro por padrão
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
    }
    
    themeToggle.addEventListener('click', function() {
        const isDark = document.body.classList.toggle('dark-theme');
        localStorage.setItem('lucca-theme', isDark ? 'dark' : 'light');
    });
}

// NAVEGAÇÃO INTELIGENTE - VERSÃO SIMPLES E FLUIDA
function initSmartNavigation() {
    const smartNavButton = document.getElementById('smartNavButton');
    const navArrow = document.getElementById('navArrow');
    
    if (!smartNavButton || !navArrow) return;
    
    // Variáveis de controle
    let lastScrollPosition = window.pageYOffset;
    let isAtBottom = false;
    let currentArrowDirection = 'down';
    let inactivityTimeout = null;
    const TIME_TO_HIDE = 1100;
    
    // Configurações otimizadas
    const SCROLL_CONFIG = {
        toTop: {
            duration: 2.6,       // Subir mais lento - tempo premium
            easing: (t) => 1 - Math.pow(1 - t, 3) // easeOutCubic
        },
        toBottom: {
            duration: 2.2,       // Descer um pouco mais rápido
            easing: (t) => 1 - Math.pow(1 - t, 3) // easeOutCubic
        }
    };
    
    // 1. Função para esconder o botão
    function hideButton() {
        if (!smartNavButton.matches(':hover')) {
            smartNavButton.classList.remove('active');
        }
    }
    
    // 2. Função para mostrar e resetar o timer
    function showButton() {
        if (window.pageYOffset > 100) {
            smartNavButton.classList.add('active');
        } else {
            smartNavButton.classList.remove('active');
        }
        
        if (inactivityTimeout) clearTimeout(inactivityTimeout);
        inactivityTimeout = setTimeout(hideButton, TIME_TO_HIDE);
    }
    
    // 3. Lógica de Clique Simples
    smartNavButton.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        
        if (inactivityTimeout) clearTimeout(inactivityTimeout);
        
        // Feedback tátil mínimo
        this.style.transform = 'scale(0.95)';
        setTimeout(() => {
            this.style.transform = 'scale(1)';
        }, 150);
        
        // Decide a direção com durações diferentes
        if (currentArrowDirection === 'up') {
            // Scroll para o TOPO (mais lento)
            lenis.scrollTo(0, {
                duration: SCROLL_CONFIG.toTop.duration,
                easing: SCROLL_CONFIG.toTop.easing
            });
        } else {
            // Scroll para o FINAL (um pouco mais rápido)
            lenis.scrollTo('#section5', {
                duration: SCROLL_CONFIG.toBottom.duration,
                easing: SCROLL_CONFIG.toBottom.easing
            });
        }
        
        // Mantém o botão visível
        smartNavButton.classList.add('active');
    });
    
    // 4. Manter visível se passar o mouse em cima
    smartNavButton.addEventListener('mouseenter', function() {
        if (inactivityTimeout) clearTimeout(inactivityTimeout);
        smartNavButton.classList.add('active');
    });
    
    smartNavButton.addEventListener('mouseleave', function() {
        inactivityTimeout = setTimeout(hideButton, TIME_TO_HIDE);
    });
    
    // 5. Monitorar o Scroll para atualizar direção
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        const totalHeight = document.body.scrollHeight - window.innerHeight;
        
        // A) Mostra/esconde o botão
        showButton();
        
        // B) Lógica da Seta (Direção)
        isAtBottom = currentScroll >= (totalHeight - 50);
        
        if (isAtBottom || (currentScroll < lastScrollPosition && currentScroll > 100)) {
            // Scrollando pra CIMA ou chegou no FUNDO
            if (currentArrowDirection !== 'up') {
                navArrow.className = 'fas fa-chevron-up nav-arrow';
                smartNavButton.title = 'Voltar ao topo';
                currentArrowDirection = 'up';
            }
        } else {
            // Scrollando pra BAIXO
            if (currentArrowDirection !== 'down' && !isAtBottom) {
                navArrow.className = 'fas fa-chevron-down nav-arrow';
                smartNavButton.title = 'Ir para o final';
                currentArrowDirection = 'down';
            }
        }
        
        lastScrollPosition = currentScroll;
    }, { passive: true });
    
    // 6. Inicialização
    showButton();
}
// INICIALIZAÇÃO PRINCIPAL
document.addEventListener('DOMContentLoaded', function() {
    // Inicializa todos os componentes
    initPure3DCarousel();
    initYouTubeVideo();
    initCascadeEffect();
    initHeaderScroll();
    initExpandableSection();
    initThemeToggle();
    initSmartNavigation();
    
    // Cards clicáveis
    document.querySelectorAll('.packaging-card').forEach(card => {
        card.addEventListener('click', function(e) {
            if (!e.target.closest('.packaging-button')) {
                const link = this.querySelector('.packaging-button');
                if (link && link.href) {
                    window.open(link.href, '_blank');
                }
            }
        });
    });
    
    // Botão escolha paladar
    document.querySelectorAll('.paladar-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const compareHeader = document.getElementById('compareHeader');
            if (compareHeader) {
                compareHeader.click();
                setTimeout(() => {
                    compareHeader.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 300);
            }
        });
    });
});

// Suporte para navegadores antigos
if (window.NodeList && !NodeList.prototype.forEach) {
    NodeList.prototype.forEach = Array.prototype.forEach;
}const cursor = document.querySelector('.custom-cursor');
const links = document.querySelectorAll('a, button, .carousel-3d-item, .packaging-card');

document.addEventListener('mousemove', (e) => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
});

links.forEach(link => {
    link.addEventListener('mouseenter', () => {
        cursor.classList.add('hovered');
    });
    link.addEventListener('mouseleave', () => {
        cursor.classList.remove('hovered');
    });
});// ======================
// ======================
// SLIDER MOBILE - VERSÃO CORRIGIDA SEM CONFLITOS
// ======================

// ============================
// SLIDER SIMPLES E FLUIDO
// ============================

function initSimpleSlider() {
    const sliderContainer = document.querySelector('.packaging-slider-container');
    if (!sliderContainer) return;
    
    // Verifica se estamos em mobile
    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    if (!isMobile) {
        // Em desktop, não inicializa o slider
        const packagingSlider = document.querySelector('.packaging-slider');
        if (packagingSlider) {
            packagingSlider.style.transform = 'none';
            packagingSlider.style.display = 'grid';
        }
        return;
    }
    
    const slider = document.querySelector('.packaging-slider');
    const cards = slider.querySelectorAll('.packaging-card');
    const indicators = document.querySelectorAll('.slider-indicator');
    
    if (cards.length === 0) return;
    
    // Configurações
    const cardCount = cards.length;
    const cardWidth = cards[0].offsetWidth + 16; // width + gap
    let currentPosition = 0;
    let isDragging = false;
    let startPosition = 0;
    let velocity = 0;
    let animationId = null;
    let lastTimestamp = 0;
    
    // Duplica os cards para criar efeito infinito
    function duplicateCards() {
        // Clona todos os cards e adiciona no final
        cards.forEach(card => {
            const clone = card.cloneNode(true);
            slider.appendChild(clone);
        });
        
        // Clona todos os cards e adiciona no início
        cards.forEach(card => {
            const clone = card.cloneNode(true);
            slider.insertBefore(clone, slider.firstChild);
        });
        
        // Posição inicial para mostrar cards originais
        currentPosition = cardWidth * cardCount;
        updateSliderPosition();
        updateIndicators();
    }
    
    // Atualiza posição do slider
    function updateSliderPosition() {
        slider.style.transform = `translateX(-${currentPosition}px)`;
    }
    
    // Atualiza indicadores
    function updateIndicators() {
        const totalCards = cardCount * 3; // Original + cópias
        const visibleIndex = Math.round(currentPosition / cardWidth) % cardCount;
        
        indicators.forEach((indicator, index) => {
            indicator.classList.toggle('active', index === visibleIndex);
        });
    }
    
    // Anima o slider com física simples
    function animateSlider(timestamp) {
        if (!lastTimestamp) lastTimestamp = timestamp;
        const deltaTime = timestamp - lastTimestamp;
        lastTimestamp = timestamp;
        
        // Aplica fricção
        velocity *= 0.95;
        
        // Aplica velocidade à posição
        currentPosition += velocity * (deltaTime / 16);
        
        // Limita a posição para área válida
        const minPosition = 0;
        const maxPosition = cardWidth * (cardCount * 2);
        
        if (currentPosition < minPosition) {
            currentPosition = maxPosition - (minPosition - currentPosition);
        } else if (currentPosition > maxPosition) {
            currentPosition = minPosition + (currentPosition - maxPosition);
        }
        
        updateSliderPosition();
        
        // Continua animação se ainda há velocidade
        if (Math.abs(velocity) > 0.1) {
            animationId = requestAnimationFrame(animateSlider);
        } else {
            // Snap para card mais próximo
            snapToNearestCard();
            animationId = null;
        }
    }
    
    // Snapa para o card mais próximo
    function snapToNearestCard() {
        const targetPosition = Math.round(currentPosition / cardWidth) * cardWidth;
        const diff = targetPosition - currentPosition;
        
        // Anima suavemente para a posição
        velocity = diff * 0.1;
        if (animationId === null) {
            lastTimestamp = 0;
            animationId = requestAnimationFrame(animateSlider);
        }
    }
    
    // Inicia o arrasto
    function startDrag(clientX) {
        isDragging = true;
        startPosition = clientX;
        velocity = 0;
        
        if (animationId) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }
        
        slider.style.transition = 'none';
        slider.style.cursor = 'grabbing';
    }
    
    // Atualiza durante o arrasto
    function updateDrag(clientX) {
        if (!isDragging) return;
        
        const deltaX = clientX - startPosition;
        currentPosition -= deltaX;
        startPosition = clientX;
        
        // Calcula velocidade para animação posterior
        velocity = -deltaX;
        
        updateSliderPosition();
    }
    
    // Termina o arrasto
    function endDrag() {
        if (!isDragging) return;
        
        isDragging = false;
        slider.style.transition = 'transform 0.3s ease-out';
        slider.style.cursor = 'grab';
        
        // Inicia animação com física
        lastTimestamp = 0;
        animationId = requestAnimationFrame(animateSlider);
        
        updateIndicators();
    }
    
    // Move para um índice específico
    function goToIndex(index) {
        if (isDragging) return;
        
        currentPosition = cardWidth * (cardCount + index);
        
        // Suaviza a transição
        slider.style.transition = 'transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
        updateSliderPosition();
        
        setTimeout(() => {
            slider.style.transition = 'transform 0.3s ease-out';
            updateIndicators();
        }, 400);
    }
    
    // Inicializa
    duplicateCards();
    
    // Event Listeners para mouse
    sliderContainer.addEventListener('mousedown', (e) => {
        e.preventDefault();
        startDrag(e.clientX);
    });
    
    document.addEventListener('mousemove', (e) => {
        if (isDragging) {
            e.preventDefault();
            updateDrag(e.clientX);
        }
    });
    
    document.addEventListener('mouseup', () => {
        endDrag();
    });
    
    // Event Listeners para touch
    sliderContainer.addEventListener('touchstart', (e) => {
        startDrag(e.touches[0].clientX);
    }, { passive: true });
    
    sliderContainer.addEventListener('touchmove', (e) => {
        if (isDragging) {
            updateDrag(e.touches[0].clientX);
        }
    }, { passive: true });
    
    sliderContainer.addEventListener('touchend', () => {
        endDrag();
    });
    
    // Indicadores clicáveis
    indicators.forEach((indicator, index) => {
        indicator.addEventListener('click', () => {
            goToIndex(index);
        });
    });
    
    // Inicializa com cursor apropriado
    slider.style.cursor = 'grab';
    
    // Auto-slide opcional (descomente se quiser)
    /*
    let autoSlideInterval;
    
    function startAutoSlide() {
        autoSlideInterval = setInterval(() => {
            const nextIndex = (Math.round(currentPosition / cardWidth) % cardCount) + 1;
            goToIndex(nextIndex % cardCount);
        }, 5000);
    }
    
    function stopAutoSlide() {
        clearInterval(autoSlideInterval);
    }
    
    // Inicia auto-slide
    startAutoSlide();
    
    // Pausa quando interage
    sliderContainer.addEventListener('mousedown', stopAutoSlide);
    sliderContainer.addEventListener('touchstart', stopAutoSlide);
    sliderContainer.addEventListener('mouseleave', () => {
        setTimeout(startAutoSlide, 3000);
    });
    sliderContainer.addEventListener('touchend', () => {
        setTimeout(startAutoSlide, 3000);
    });
    */
}

// Inicializa quando a página carrega
document.addEventListener('DOMContentLoaded', () => {
    initSimpleSlider();
    
    // Re-inicializa quando a janela é redimensionada
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(initSimpleSlider, 250);
    });
});// Função para o GIF que cresce na Seção 5
function initSection5Grow() {
    const section = document.getElementById('section5');
    const wrapper = document.getElementById('gifGrowTarget');
    
    if (!section || !wrapper) return;

    function animateSection5() {
        const rect = section.getBoundingClientRect();
        const windowHeight = window.innerHeight;

        // Verifica se a seção está visível
        if (rect.top < windowHeight && rect.bottom > 0) {
            
            // Calcula quanto da seção já apareceu
            // Ajuste o divisor (windowHeight + rect.height) para controlar a velocidade
            let progress = 1 - (rect.top / windowHeight);
            
            // Limites
            if (progress < 0) progress = 0;
            if (progress > 1) progress = 1;

            // Lógica de Escala: de 0.85 (borda) até 1.00 (tela cheia)
            // Aceleramos um pouco o progresso (* 1.2) para preencher antes de chegar no rodapé total
            let scale = 0.85 + (progress * 0.20); 
            
            if (scale > 1) scale = 1;

            // Lógica de Border Radius: de 24px para 0px conforme cresce
            let borderRadius = 24 - (progress * 30);
            if (borderRadius < 0) borderRadius = 0;

            // Aplica as transformações
            wrapper.style.transform = `scale(${scale})`;
            wrapper.style.borderRadius = `${borderRadius}px`;
        }

        requestAnimationFrame(animateSection5);
    }

    // Inicia o loop
    requestAnimationFrame(animateSection5);
}

// Adicione ao inicializador
document.addEventListener('DOMContentLoaded', function() {
    // ... suas outras funções ...
    initSection5Grow(); 
});// Função para o efeito Shrink (Diminuir) no Hero
function initHeroShrink() {
    const heroWrapper = document.getElementById('heroShrinkTarget');
    if (!heroWrapper) return;

    function animateHero() {
        const scrollY = window.scrollY;
        
        // Define até quantos pixels de scroll a animação acontece (ex: 600px)
        const animationRange = 600;
        
        // Calcula o progresso (0 a 1)
        let progress = scrollY / animationRange;
        
        // Limita o progresso para não passar de 1
        if (progress > 1) progress = 1;
        if (progress < 0) progress = 0;

        // LÓGICA INVERSA:
        // Scroll 0 (Topo) -> Scale 1.0, Radius 0px
        // Scroll 600 (Baixo) -> Scale 0.90, Radius 40px
        
        // Começa em 1 e diminui até 0.90
        let scale = 1 - (0.10 * progress); 
        
        // Começa em 0 e aumenta até 40px
        let borderRadius = 40 * progress;
        
        // Aplica os estilos
        heroWrapper.style.transform = `scale(${scale})`;
        heroWrapper.style.borderRadius = `${borderRadius}px`;
        
        requestAnimationFrame(animateHero);
    }

    // Inicia o loop de animação
    requestAnimationFrame(animateHero);
}

// Inicialize dentro do DOMContentLoaded existente
document.addEventListener('DOMContentLoaded', function() {
    initHeroShrink(); // <--- Adicione esta linha
    
    // ... suas outras funções (initPure3DCarousel, initYouTubeVideo, etc)
});