window.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('matrix-canvas');
    const ctx = canvas.getContext('2d');

    // Налаштовуємо розміри полотна під розмір секції
    function resizeCanvas() {
        const parent = canvas.parentElement;
        canvas.width = parent.offsetWidth;
        canvas.height = parent.offsetHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Символи матриці (цифри, катакана та латиниця для кібер-вигляду)
    const katakana = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const alphabet = katakana.split('');

    const fontSize = 16;
    // Вираховуємо кількість стовпчиків залежно від ширини екрана
    const columns = canvas.width / fontSize;

    // Масив для відстеження координати Y для кожного стовпчика
    const rainDrops = [];
    for (let x = 0; x < columns; x++) {
        // Рандомізуємо початкову позицію Y, щоб дощ йшов не одночасно
        rainDrops[x] = Math.random() * -canvas.height;
    }

    function draw() {
        // Створюємо напівпрозорий чорний фон, що затирає попередні кадри і створює "шлейф"
        ctx.fillStyle = 'rgba(5, 5, 7, 0.06)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Налаштовуємо шрифт
        ctx.font = fontSize + 'px monospace';

        // Малюємо символи
        for (let i = 0; i < rainDrops.length; i++) {
            // Випадковий символ з масиву
            const text = alphabet[Math.floor(Math.random() * alphabet.length)];
            
            // Задаємо твій колір #00ccff
            ctx.fillStyle = '#00ccff';
            
            // Перший символ у стовпчику робимо білішим для ефекту яскравого спалаху на кінці комети
            if (Math.random() > 0.98) {
                ctx.fillStyle = '#fff';
            }

            // Малюємо символ на його позиції
            const x = i * fontSize;
            const y = rainDrops[i] * fontSize;

            ctx.fillText(text, x, y);

            // Якщо стовпчик дійшов до низу екрана, повертаємо його наверх з випадковим запізненням
            if (y > canvas.height && Math.random() > 0.975) {
                rainDrops[i] = 0;
            }

            // Рухаємо краплю вниз
            rainDrops[i]++;
        }
    }

    // Запускаємо цикл анімації (приблизно 30 кадрів на секунду для кінематографічності)
    setInterval(draw, 33);
});

window.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('flowfield-canvas');
    const ctx = canvas.getContext('2d');

    // Автоматичний ресайз під розміри секції Contact
    function resizeCanvas() {
        const parent = canvas.parentElement;
        canvas.width = parent.offsetWidth;
        canvas.height = parent.offsetHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Налаштування ефекту під стиль BynnuX
    const opt = {
        particles: window.innerWidth / 5 ? 300 : 150, // Кількість ліній залежно від екрану
        noiseScale: 0.005,
        strokeWeight: 1.2,
        tail: 0.12, // Ефект згасання хвоста (чим менше — тим довші хвости)
    };

    const particles = [];
    let time = 0;

    // Клас окремої частинки-волокна
    class FlowParticle {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            this.lx = x; // Попередня координата X
            this.ly = y; // Попередня координата Y
            this.vx = 0;
            this.vy = 0;
            
            // Рандомізуємо колір: 80% ліній — твій фірмовий ціан, 20% — яскраві сріблясті спалахи
            this.isWhite = Math.random() > 0.8;
            this.color = this.isWhite ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 204, 255, 0.25)';
            
            // Швидкість руху
            this.maxSpeed = this.isWhite ? 2.5 : 1.8;
        }

        update() {
            this.follow();

            this.x += this.vx;
            this.y += this.vy;

            // Обмеження швидкості
            const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
            if (speed > this.maxSpeed) {
                this.vx = (this.vx / speed) * this.maxSpeed;
                this.vy = (this.vy / speed) * this.maxSpeed;
            }

            this.edges();
        }

        follow() {
            // Математична генерація векторного поля плавних кібер-хвиль
            let angle = (Math.sin(this.x * opt.noiseScale) + Math.cos(this.y * opt.noiseScale) + time * 0.002) * Math.PI * 0.8;
            
            // Додаємо силу до швидкості
            this.vx += Math.cos(angle) * 0.5;
            this.vy += Math.sin(angle) * 0.3;
        }

        edges() {
            // Якщо лінія вилітає за межі — переносимо її з іншого боку
            if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.lx = this.x;
                this.ly = this.y;
                this.vx = 0;
                this.vy = 0;
            }
        }

        render() {
            ctx.beginPath();
            ctx.moveTo(this.lx, this.ly);
            ctx.lineTo(this.x, this.y);
            ctx.strokeStyle = this.color;
            ctx.lineWidth = opt.strokeWeight;
            ctx.stroke();

            // Оновлюємо старі координати
            this.lx = this.x;
            this.ly = this.y;
        }
    }

    // Ініціалізація масиву частинок
    for (let i = 0; i < opt.particles; i++) {
        particles.push(new FlowParticle(Math.random() * canvas.width, Math.random() * canvas.height));
    }

    // Головний цикл анімації
    function animate() {
        time++;
        
        // Малюємо напівпрозорий фон секції для створення ефекту поступового танення ліній
        ctx.fillStyle = `rgba(5, 5, 7, ${opt.tail})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Оновлюємо та рендеримо кожну лінію
        for (let p of particles) {
            p.update();
            p.render();
        }

        requestAnimationFrame(animate);
    }

    animate();
});

/*-----------------------------------------------------------
🔥 СЕЙВ-ВАРІАНТ ПЛАВНОЇ ПРОКРУТКИ (І ДЛЯ КОНКРЕТНИХ БЛОКІВ, І ДЛЯ "#")
-----------------------------------------------------------*/
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault(); 

        const targetId = this.getAttribute('href');

        // ЯКЩО ЦЕ ПРОСТО "#" — плавно крутимо на самий верх сторінки (до тегу body)
        if (targetId === '#') {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
            return; // Виходимо з функції, щоб код нижче не шукав порожній елемент
        }

        // ЯКЩО ЦЕ ЯКІР (наприклад, "#baks-portfolio") — шукаємо цей елемент
        const targetElement = document.querySelector(targetId);

        if (targetElement) {
            targetElement.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});