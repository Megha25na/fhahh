document.addEventListener('DOMContentLoaded', () => {

    const page1 = document.getElementById('page-1');
    const page2 = document.getElementById('page-2');
    const page3 = document.getElementById('page-3');

    const btnEnter = document.getElementById('btn-enter');
    const btnYes = document.getElementById('btn-yes');
    const btnNo = document.getElementById('btn-no');
    const btnReplay = document.getElementById('btn-replay');

    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');
    let confettiParticles = [];
    let animationFrameId;

    // Set canvas size
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // Load your custom MP3 file (make sure the filename here matches your file exactly)
    const noSound = new Audio('fhahh.mp3'); // Replace 'fhahh.mp3' with your real file name
    noSound.volume = 1.0;

    function playWhooshSound() {
        // Reset the audio to the beginning in case they trigger it rapidly
        noSound.currentTime = 0;
        noSound.play().catch(e => console.log("Audio play failed, user may need to interact first:", e));
    }

    function switchPage(fromPage, toPage) {
        fromPage.classList.remove('active');
        setTimeout(() => {
            fromPage.classList.add('hidden');
            toPage.classList.remove('hidden');
            // triggers reflow
            void toPage.offsetWidth; 
            toPage.classList.add('active');
        }, 500); // Wait for transition
    }

    btnEnter.addEventListener('click', () => {
        switchPage(page1, page2);
    });

    btnYes.addEventListener('click', () => {
        switchPage(page2, page3);
        startConfetti();
    });

    btnReplay.addEventListener('click', () => {
        stopConfetti();
        // Restore NO button
        document.querySelector('#page-2 .actions').appendChild(btnNo);
        btnNo.style.position = 'static';
        btnNo.style.transform = 'none';
        switchPage(page3, page1);
    });

    // Runaway NO button logic
    function escapeBtn() {
        playWhooshSound();
        
        // Move out of the card to avoid CSS transform bugs that push it off-screen
        if (btnNo.parentElement !== document.body) {
            document.body.appendChild(btnNo);
            btnNo.style.position = 'fixed';
            btnNo.style.zIndex = '999';
        }

        // Calculate random position within screen bounds
        const btnWidth = btnNo.offsetWidth;
        const btnHeight = btnNo.offsetHeight;
        
        // Use a safe margin around the screen
        const margin = 20; 
        
        // Ensure minimum and maximum boundaries
        const minX = margin;
        const maxX = Math.max(margin, window.innerWidth - btnWidth - margin);
        
        const minY = margin;
        const maxY = Math.max(margin, window.innerHeight - btnHeight - margin);
        
        // Uniform random distribution within the safe coordinates
        const newX = Math.floor(Math.random() * (maxX - minX + 1)) + minX;
        const newY = Math.floor(Math.random() * (maxY - minY + 1)) + minY;
        
        btnNo.style.left = `${newX}px`;
        btnNo.style.top = `${newY}px`;
        
        // Add random slight rotation for fun
        const randomRot = Math.floor(Math.random() * 40) - 20;
        btnNo.style.transform = `rotate(${randomRot}deg) scale(1.1)`;
        
        setTimeout(() => {
            btnNo.style.transform = `rotate(${randomRot}deg) scale(1)`;
        }, 150);
    }

    const triggerEvents = ['mouseover', 'touchstart', 'click'];
    triggerEvents.forEach(eventType => {
        btnNo.addEventListener(eventType, (e) => {
            e.preventDefault();
            escapeBtn();
        });
    });

    // Confetti logic
    const colors = ['#fce18a', '#ff726d', '#b48def', '#f4306d', '#42e695'];

    function ConfettiParticle() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height - canvas.height;
        this.w = Math.random() * 10 + 5;
        this.h = Math.random() * 10 + 5;
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.speed = Math.random() * 3 + 2;
        this.angle = Math.random() * 360;
        this.spin = Math.random() < 0.5 ? -1 : 1;
        this.spinSpeed = Math.random() * 0.05 + 0.01;
        this.opacity = 1;
    }

    ConfettiParticle.prototype.draw = function() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.w / 2, -this.h / 2, this.w, this.h);
        ctx.restore();
    };

    ConfettiParticle.prototype.update = function() {
        this.y += this.speed;
        this.angle += this.spin * this.spinSpeed;
        if (this.y > canvas.height) {
            this.x = Math.random() * canvas.width;
            this.y = -20;
        }
    };

    function startConfetti() {
        confettiParticles = [];
        for (let i = 0; i < 150; i++) {
            confettiParticles.push(new ConfettiParticle());
        }
        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            confettiParticles.forEach(p => {
                p.update();
                p.draw();
            });
            animationFrameId = requestAnimationFrame(animate);
        }
        animate();
    }

    function stopConfetti() {
        cancelAnimationFrame(animationFrameId);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        confettiParticles = [];
    }
});
