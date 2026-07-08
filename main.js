document.addEventListener("DOMContentLoaded", () => {
    // 注册 GSAP 滚动触发插件
    gsap.registerPlugin(ScrollTrigger);

    // ==========================================
    // 1. 顶级音频管家系统（平滑渐入与绕过自动播放限制）
    // ==========================================
    const bgm = document.getElementById("bgm");
    const musicBtn = document.getElementById("music-btn");
    let isPlaying = false;
    let audioInitialized = false;

    // 默认音量归零，用于渐入
    bgm.volume = 0;

    // 音量平滑渐入函数
    const fadeAudioIn = () => {
        let currentVol = 0;
        const targetVol = 0.45; // 限制最大音量，防破音并提供舒适背景感
        const fadeInterval = setInterval(() => {
            if (currentVol < targetVol) {
                currentVol += 0.03;
                bgm.volume = Math.min(currentVol, targetVol);
            } else {
                clearInterval(fadeInterval);
            }
        }, 150);
    };

    // 播放/暂停核心状态机
    const toggleMusic = () => {
        if (isPlaying) {
            bgm.pause();
            musicBtn.classList.remove("playing");
        } else {
            bgm.play().then(() => {
                if (!audioInitialized) {
                    fadeAudioIn();
                    audioInitialized = true;
                }
                musicBtn.classList.add("playing");
            }).catch(err => {
                console.log("互动限制: 等待用户点击或滑动屏幕来激活音乐频道");
            });
        }
        isPlaying = !isPlaying;
    };

    // 智能拦截：用户首次产生屏幕触碰或点击动作时，立刻无感起播
    const triggerAudioOnInteraction = () => {
        if (!audioInitialized) {
            toggleMusic();
        }
        // 全局卸载监听器，确保只执行一次
        document.body.removeEventListener('touchstart', triggerAudioOnInteraction);
        document.body.removeEventListener('click', triggerAudioOnInteraction);
    };

    document.body.addEventListener('touchstart', triggerAudioOnInteraction, { once: true });
    document.body.addEventListener('click', triggerAudioOnInteraction, { once: true });

    // 单独点击右上角控制按钮
    musicBtn.addEventListener("click", (e) => {
        e.stopPropagation(); // 阻止冒泡
        toggleMusic();
    });


    // ==========================================
    // 2. 电影级转场与视差滚动动画 (GSAP)
    // ==========================================
    // 首页容器优雅渲染进场
    gsap.from(".hero-content", {
        duration: 1.8,
        y: 60,
        opacity: 0,
        scale: 0.96,
        ease: "power4.out"
    });

    // 逐个触发时间轴节点的淡入和镜头推进
    gsap.utils.toArray('.timeline-item').forEach(item => {
        gsap.from(item, {
            scrollTrigger: {
                trigger: item,
                start: "top 88%", // 当节点到达屏幕下方 88% 的位置时触发
                toggleActions: "play none none none"
            },
            y: 45,
            opacity: 0,
            scale: 0.98,
            duration: 1.2,
            ease: "power2.out"
        });
    });


    // ==========================================
    // 3. 画廊轮播系统初始化 (Swiper)
    // ==========================================
    new Swiper(".mySwiper", {
        effect: "cards",
        cardsEffect: {
            slideShadows: false, // 禁用自带的生硬黑影，保持毛玻璃通透
            rotate: true,
            perSlideRotate: 3,
            perSlideOffset: 10,
        },
        grabCursor: true,
        centeredSlides: true,
        slidesPerView: "auto",
        loop: true,
        pagination: {
            el: ".swiper-pagination",
            clickable: true
        }
    });


    // ==========================================
    // 4. 高级 Canvas 粒子星空与天空引擎（樱花 + 星闪 + 流星）
    // ==========================================
    const canvas = document.getElementById("bg-canvas");
    const ctx = canvas.getContext("2d");
    let w, h;

    const resizeCanvas = () => {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();

    const starField = [];
    const sakuraPetals = [];
    let activeMeteor = null;

    // 初始化静谧夜空星星数组
    const starCount = Math.min(110, Math.floor(w * 0.15));
    for (let i = 0; i < starCount; i++) {
        starField.push({
            x: Math.random() * w,
            y: Math.random() * h,
            radius: Math.random() * 1.3,
            alpha: Math.random(),
            twinkleSpeed: 0.008 + Math.random() * 0.015
        });
    }

    // 初始化唯美樱花花瓣
    const petalCount = 28;
    for (let i = 0; i < petalCount; i++) {
        sakuraPetals.push({
            x: Math.random() * w,
            y: Math.random() * h - h,
            size: Math.random() * 5 + 4,
            speedY: Math.random() * 0.8 + 0.6,
            speedX: Math.random() * 0.6 - 0.2,
            angle: Math.random() * 360,
            rotationSpeed: Math.random() * 0.04 - 0.02
        });
    }

    // 生成随机单颗流星的发生器
    const generateMeteor = () => {
        activeMeteor = {
            x: Math.random() * (w * 0.6),
            y: 0,
            length: Math.random() * 80 + 50,
            speed: Math.random() * 6 + 7,
            alpha: 1
        };
    };

    // 渲染主循环
    const renderLoop = () => {
        ctx.clearRect(0, 0, w, h);

        // A. 绘制繁星闪烁效果
        starField.forEach(star => {
            star.alpha += star.twinkleSpeed;
            if (star.alpha > 1 || star.alpha < 0) {
                star.twinkleSpeed *= -1; // 反转透明度递增方向
            }
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${Math.abs(star.alpha)})`;
            ctx.fill();
        });

        // B. 动态绘制流星轨迹
        if (!activeMeteor && Math.random() < 0.003) { // 极小概率随机触发
            generateMeteor();
        }
        if (activeMeteor) {
            ctx.save();
            let gradient = ctx.createLinearGradient(
                activeMeteor.x, activeMeteor.y, 
                activeMeteor.x - activeMeteor.length, activeMeteor.y - activeMeteor.length
            );
            gradient.addColorStop(0, `rgba(255, 224, 102, ${activeMeteor.alpha})`);
            gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
            
            ctx.strokeStyle = gradient;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(activeMeteor.x, activeMeteor.y);
            ctx.lineTo(activeMeteor.x - activeMeteor.length, activeMeteor.y - activeMeteor.length);
            ctx.stroke();
            ctx.restore();

            // 更新流星物理参数
            activeMeteor.x += activeMeteor.speed;
            activeMeteor.y += activeMeteor.speed;
            activeMeteor.alpha -= 0.012;

            if (activeMeteor.y > h || activeMeteor.x > w || activeMeteor.alpha <= 0) {
                activeMeteor = null; // 销毁流星
            }
        }

        // C. 绘制日系宫崎骏风格飘落樱花花瓣
        sakuraPetals.forEach(petal => {
            petal.y += petal.speedY;
            petal.x += petal.speedX;
            petal.angle += petal.rotationSpeed;

            // 超出边界重置回顶部
            if (petal.y > h || petal.x > w || petal.x < -20) {
                petal.y = -20;
                petal.x = Math.random() * w;
                petal.speedY = Math.random() * 0.8 + 0.6;
            }

            ctx.save();
            ctx.translate(petal.x, petal.y);
            ctx.rotate(petal.angle);
            ctx.beginPath();
            // 精巧描绘心形瓣片
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(petal.size / 2, -petal.size, petal.size, -petal.size / 3, 0, petal.size);
            ctx.bezierCurveTo(-petal.size, -petal.size / 3, -petal.size / 2, -petal.size, 0, 0);
            ctx.fillStyle = "rgba(255, 183, 197, 0.75)";
            ctx.fill();
            ctx.restore();
        });

        requestAnimationFrame(renderLoop);
    };

    // 引擎开动
    renderLoop();
});
