document.addEventListener('DOMContentLoaded', () => {

    /* ============================
       0. 전역 변수 설정 (마우스, 모드 스위치)
       ============================ */
    let mouseX = 0;
    let mouseY = 0;
    let isLoveMode = false; // ♥ 사랑 모드 스위치 (여기 정의됨!)

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    /* ============================
       1. 커스텀 커서 로직
       ============================ */
    const cursorDot = document.querySelector('.cursor-dot');
    const cursorOutline = document.querySelector('.cursor-outline');

    if (cursorDot && cursorOutline) {
        window.addEventListener('mousemove', (e) => {
            const posX = e.clientX;
            const posY = e.clientY;

            // 작은 점은 마우스를 즉시 따라감
            cursorDot.style.left = `${posX}px`;
            cursorDot.style.top = `${posY}px`;

            // 큰 원은 부드럽게 따라감
            cursorOutline.animate({
                left: `${posX}px`,
                top: `${posY}px`
            }, { duration: 500, fill: "forwards" });
        });

        // 호버 효과
        const hoverElements = document.querySelectorAll('a, button, .photo-frame');
        hoverElements.forEach(el => {
            el.addEventListener('mouseenter', () => document.body.classList.add('hovering'));
            el.addEventListener('mouseleave', () => document.body.classList.remove('hovering'));
        });
    }

    /* ============================
       2. 오디오 플레이어
       ============================ */
    const bgm = document.getElementById('bgm');
    const playBtn = document.getElementById('playBtn');
    const playIcon = playBtn ? playBtn.querySelector('.icon-play') : null;
    const pauseIcon = playBtn ? playBtn.querySelector('.icon-pause') : null;
    const volumeSlider = document.getElementById('volumeSlider');

    if (playBtn && bgm) {
        function togglePlay() {
            if (bgm.paused) {
                bgm.play();
                playIcon.style.display = 'none';
                pauseIcon.style.display = 'block';
            } else {
                bgm.pause();
                playIcon.style.display = 'block';
                pauseIcon.style.display = 'none';
            }
        }
        playBtn.addEventListener('click', togglePlay);
    }

    if (volumeSlider && bgm) {
        bgm.volume = 0.5;
        volumeSlider.addEventListener('input', (e) => {
            bgm.volume = e.target.value;
        });
    }

    /* ============================
       3. 로딩 & 애니메이션
       ============================ */
    const loader = document.getElementById('loader');
    const body = document.body;

    if (loader) {
        setTimeout(() => {
            loader.classList.add('slide-up');
            setTimeout(() => {
                body.classList.add('loaded');
                // 자동 재생 시도
                if (bgm) {
                    bgm.play().then(() => {
                        if (playIcon) playIcon.style.display = 'none';
                        if (pauseIcon) pauseIcon.style.display = 'block';
                    }).catch(error => {
                        console.log("자동 재생 차단됨.");
                    });
                }
            }, 500);
        }, 2500);
    }

    // 스크롤 등장이펙트
    const observerOptions = { root: null, rootMargin: '0px', threshold: 0.1 };
    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.text-reveal').forEach(el => observer.observe(el));

    /* ============================
       4. 눈 내리는 효과 (핵심 로직 포함)
       ============================ */
    const canvas = document.getElementById('snowCanvas');
    const ctx = canvas.getContext('2d');
    let width, height, snowflakes = [];

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    }

    class Snowflake {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.velocity = Math.random() * 1 + 0.5;
            this.radius = Math.random() * 2 + 1;
            this.swing = Math.random() * 3;
        }

        update() {
            // 1. 낙하
            this.y += this.velocity;
            this.x += Math.sin(this.y * 0.01) * 0.5;

            // 2. 마우스 회피 (모세의 기적)
            const dx = this.x - mouseX;
            const dy = this.y - mouseY;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const maxDistance = 100;

            if (distance < maxDistance) {
                const forceDirectionX = dx / distance;
                const forceDirectionY = dy / distance;
                const force = (maxDistance - distance) / maxDistance;
                this.x += forceDirectionX * force * 5;
                this.y += forceDirectionY * force * 5;
            }

            // 3. 리셋
            if (this.y > height) {
                this.y = -10;
                this.x = Math.random() * width;
            }
        }

        draw() {
            if (isLoveMode) {
                // [하트 모드 ON]
                ctx.font = (this.radius * 15) + "px Arial";
                ctx.fillStyle = "#ff6b6b";
                ctx.fillText("♥", this.x, this.y);
            } else {
                // [기본 모드]
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(200, 210, 255, 0.6)';
                ctx.fill();
                ctx.closePath();
            }
        }
    }

    function initSnow() {
        snowflakes = [];
        for (let i = 0; i < 100; i++) snowflakes.push(new Snowflake());
    }

    function animateSnow() {
        ctx.clearRect(0, 0, width, height);
        snowflakes.forEach(flake => {
            flake.update();
            flake.draw();
        });
        requestAnimationFrame(animateSnow);
    }

    if (canvas) {
        window.addEventListener('resize', resize);
        resize();
        initSnow();
        animateSnow();
    }

    /* ============================
       5. 타자기 효과
       ============================ */
    const typeWriterElement = document.querySelector('.type-effect');
    if (typeWriterElement) {
        const typeObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const target = entry.target;
                    const text = target.getAttribute('data-text');
                    let index = 0;
                    if (target.textContent.length > 0) return;

                    function type() {
                        if (index < text.length) {
                            target.textContent += text.charAt(index);
                            index++;
                            setTimeout(type, 150);
                        }
                    }
                    type();
                    typeObserver.unobserve(target);
                }
            });
        }, { threshold: 0.5 });
        typeObserver.observe(typeWriterElement);
    }

    /* ============================
       6. 탭 이탈 시 타이틀 변경
       ============================ */
    let docTitle = document.title;
    window.addEventListener("blur", () => document.title = "예리는 기다리는 중... ❄️");
    window.addEventListener("focus", () => {
        document.title = "다시 오셨네요! :D";
        setTimeout(() => document.title = docTitle, 2000);
    });

    /* ============================
       7. 물방울 파장 효과
       ============================ */
    window.addEventListener('click', (e) => {
        let ripple = document.createElement('div');
        ripple.classList.add('ripple');
        document.body.appendChild(ripple);
        ripple.style.left = `${e.clientX}px`;
        ripple.style.top = `${e.clientY}px`;
        ripple.addEventListener('animationend', () => ripple.remove());
    });

    /* ============================
       8. 예리 놀래키기
       ============================ */
    const yeriImg = document.getElementById('yeriImg');
    const yeriSpeech = document.getElementById('yeriSpeech');
    const yeriLines = ["흐익?!", "깜짝아...", "저, 저기요...?", "보고 계셨어요...?", "으앙!"];

    if (yeriImg && yeriSpeech) {
        yeriImg.addEventListener('click', () => {
            yeriImg.classList.add('startled');
            yeriSpeech.textContent = yeriLines[Math.floor(Math.random() * yeriLines.length)];
            yeriSpeech.classList.add('show');
            setTimeout(() => {
                yeriImg.classList.remove('startled');
                yeriSpeech.classList.remove('show');
            }, 800);
        });
    }

    /* ============================
       9. 서리 효과 (Idle Frost)
       ============================ */
    const frostOverlay = document.getElementById('frostOverlay');
    let idleTimer;

    function resetIdleTimer() {
        if (!frostOverlay) return;
        frostOverlay.classList.remove('frozen');
        clearTimeout(idleTimer);
        idleTimer = setTimeout(() => {
            frostOverlay.classList.add('frozen');
        }, 4000);
    }

    window.addEventListener('mousemove', resetIdleTimer);
    window.addEventListener('click', resetIdleTimer);
    window.addEventListener('scroll', resetIdleTimer);
    resetIdleTimer();

    /* ============================
       10. 자석 버튼
       ============================ */
    const startBtn = document.querySelector('.start-btn');
    if (startBtn) {
        startBtn.addEventListener('mousemove', (e) => {
            const position = startBtn.getBoundingClientRect();
            const x = e.clientX - position.left - position.width / 2;
            const y = e.clientY - position.top - position.height / 2;
            startBtn.style.transform = `translate(${x * 0.3}px, ${y * 0.5}px)`;
        });
        startBtn.addEventListener('mouseleave', () => {
            startBtn.style.transform = 'translate(0px, 0px)';
        });
    }

    /* ============================
       11. 시크릿 치트키 (YERI) - 하트 모드 ON
       ============================ */
    let secretCode = '';
    const secretKey = 'yeri';

    window.addEventListener('keydown', (e) => {
        secretCode += e.key.toLowerCase(); // 대소문자 무시
        if (secretCode.length > secretKey.length) {
            secretCode = secretCode.slice(secretCode.length - secretKey.length);
        }

        if (secretCode === secretKey) {
            activateLoveMode();
        }
    });

    function activateLoveMode() {
        alert("💕 예리가 당신을 발견했습니다! 💕");

        // 1. 배경색 변경
        document.body.style.transition = "background-color 1s";
        document.body.style.backgroundColor = "#ffe6e6";

        // 2. 타이틀 변경 (타이틀이 있을 때만)
        const titleEl = document.querySelector('.main-title');
        if (titleEl) titleEl.innerHTML = "LOVELY<br>YERI";

        // 3. [핵심] 스위치를 켭니다! (이제 같은 방에 있어서 잘 보임)
        isLoveMode = true;
    }

    /* ============================
           [NEW] 19. 3D 틸트 효과 (Holo Glass)
           ============================ */
    // 틸트 효과를 줄 요소들을 선택 (타이틀 박스, 시나리오 카드, 캐릭터 프레임)
    const tiltElements = document.querySelectorAll('.hero-content, .glass-card, .photo-frame');

    tiltElements.forEach(el => {
        // CSS 클래스 추가 (스타일 적용)
        el.classList.add('tilt-effect');

        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            // 요소의 정중앙 좌표 계산
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;

            // 마우스 위치와 중앙의 거리 차이
            const mouseX = e.clientX - centerX;
            const mouseY = e.clientY - centerY;

            // 회전 각도 계산 (너무 많이 돌면 어지러우니 나누기 20 정도로 약하게)
            // X축 회전은 Y좌표 차이로, Y축 회전은 X좌표 차이로 만들어야 함 (역설적)
            const rotateX = -(mouseY / 20);
            const rotateY = (mouseX / 20);

            // 적용! (Perspective는 원근감)
            el.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
        });

        // 마우스 떼면 원상복구
        el.addEventListener('mouseleave', () => {
            el.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
        });
    });

    /* ============================
       [NEW] 20. 푸터 도착 시 비눗방울 생성
       ============================ */
    const footer = document.querySelector('footer');

    if (footer) {
        const bubbleObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    startBubbles();
                } else {
                    stopBubbles();
                }
            });
        }, { threshold: 0.1 });

        bubbleObserver.observe(footer);

        let bubbleInterval;

        function startBubbles() {
            if (bubbleInterval) return; // 이미 켜져있으면 패스

            // 0.3초마다 버블 생성
            bubbleInterval = setInterval(() => {
                const bubble = document.createElement('div');
                bubble.classList.add('soap-bubble');

                // 랜덤 크기 (10px ~ 40px)
                const size = Math.random() * 30 + 10;
                bubble.style.width = `${size}px`;
                bubble.style.height = `${size}px`;

                // 랜덤 위치 (푸터 가로폭 내에서)
                bubble.style.left = `${Math.random() * 100}%`;

                // 랜덤 흔들림 (--swing 변수에 저장)
                const swing = (Math.random() - 0.5) * 100; // -50px ~ 50px 좌우 이동
                bubble.style.setProperty('--swing', `${swing}px`);

                footer.appendChild(bubble);

                // 애니메이션 끝나면 삭제
                setTimeout(() => {
                    bubble.remove();
                }, 4000);
            }, 300);
        }

        function stopBubbles() {
            clearInterval(bubbleInterval);
            bubbleInterval = null;
        }
    }

}); // 모든 코드가 여기서 끝납니다!