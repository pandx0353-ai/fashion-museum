// Основной класс для управления 3D сценой
class FashionMuseum {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.currentModel = null;
        this.isRotating = false;
        
        this.init();
    }

    // Инициализация Three.js сцены
    init() {
        // 1. Создаем сцену
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x222222);

        // 2. Создаем камеру
        this.camera = new THREE.PerspectiveCamera(
            45, 
            window.innerWidth / window.innerHeight, 
            0.1, 
            1000
        );
        this.camera.position.z = 5;

        // 3. Создаем рендерер
        const container = document.getElementById('scene-container');
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(container.clientWidth, container.clientHeight);
        container.appendChild(this.renderer.domElement);

        // 4. Добавляем освещение
        this.addLighting();

        // 5. Загружаем базовый манекен
        this.loadMannequin();

        // 6. Настраиваем обработчики событий
        this.setupEventListeners();

        // 7. Запускаем анимацию
        this.animate();
    }

    // Добавляем освещение
    addLighting() {
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(10, 10, 5);
        this.scene.add(directionalLight);
    }

    // Загружаем базовый манекен
    loadMannequin() {
        // Простой манекен (можно заменить на 3D модель)
        const geometry = new THREE.Group(); // Пока пустая группа
        
        // Добавляем ось для ориентира
        const axesHelper = new THREE.AxesHelper(2);
        this.scene.add(axesHelper);
        
        this.currentModel = geometry;
    }

    // Загружаем одежду
    loadClothing(modelPath) {
        const loader = new THREE.GLTFLoader();
        
        // Показываем загрузку
        document.getElementById('loading').style.display = 'block';

        loader.load(modelPath, (gltf) => {
            // Скрываем загрузку
            document.getElementById('loading').style.display = 'none';

            // Удаляем предыдущую модель одежды
            this.scene.children.forEach((child, index) => {
                if (child.userData && child.userData.isClothing) {
                    this.scene.remove(child);
                }
            });

            // Добавляем новую одежду
            const clothing = gltf.scene;
            clothing.userData = { isClothing: true };
            clothing.scale.set(1, 1, 1);
            this.scene.add(clothing);

            // Автоматически рассказываем про этот наряд
            this.tellAboutClothing(modelPath);

        }, undefined, (error) => {
            console.error('Ошибка загрузки модели:', error);
            document.getElementById('loading').style.display = 'none';
        });
    }

    // Рассказываем про одежду (здесь подключим AI позже)
    tellAboutClothing(modelPath) {
        const clothingName = this.getClothingName(modelPath);
        const fact = this.generateClothingFact(clothingName);
        
        document.getElementById('assistant-text').innerHTML = 
            `<strong>${clothingName}</strong><br>${fact}`;
    }

    // Генерируем факт об одежде (пока заглушка)
    generateClothingFact(name) {
        const facts = {
            'Платье XVIII век': 'Эпоха роскоши и изящества! Такие платья носили при дворе французских королей.',
            'Шляпа Викторианская': 'Символ элегантности и статуса. Украшались цветами, перьями и лентами.',
            'Плащ Ренессанс': 'Знак благородства и богатства. Часто отделывался дорогими тканями и мехом.'
        };
        
        return facts[name] || 'Интересный исторический наряд!';
    }

    // Получаем название одежды из пути к файлу
    getClothingName(modelPath) {
        const names = {
            'models/dress_18th_century.glb': 'Платье XVIII век',
            'models/victorian_hat.glb': 'Шляпа Викторианская', 
            'models/renaissance_cloak.glb': 'Плащ Ренессанс'
        };
        return names[modelPath] || 'Исторический наряд';
    }

    // Настраиваем обработчики событий
    setupEventListeners() {
        // Кнопки выбора одежды
        document.querySelectorAll('.item-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const modelPath = btn.getAttribute('data-model');
                this.loadClothing(modelPath);
            });
        });

        // Вращение модели мышкой
        const container = document.getElementById('scene-container');
        let isDragging = false;
        let previousMousePosition = { x: 0, y: 0 };

        container.addEventListener('mousedown', (e) => {
            isDragging = true;
            previousMousePosition = { x: e.clientX, y: e.clientY };
        });

        container.addEventListener('mousemove', (e) => {
            if (!isDragging) return;

            const deltaMove = {
                x: e.clientX - previousMousePosition.x,
                y: e.clientY - previousMousePosition.y
            };

            // Вращаем всю сцену
            this.scene.rotation.y += deltaMove.x * 0.01;
            this.scene.rotation.x += deltaMove.y * 0.01;

            previousMousePosition = { x: e.clientX, y: e.clientY };
        });

        container.addEventListener('mouseup', () => {
            isDragging = false;
        });

        // Кнопка голосового помощника
        document.getElementById('voice-btn').addEventListener('click', () => {
            this.activateVoiceAssistant();
        });
    }

    // Активируем голосового помощника
    activateVoiceAssistant() {
        // Пока заглушка - просто повторяем факт
        const currentText = document.getElementById('assistant-text').innerHTML;
        this.speakText(currentText);
    }

    // Озвучиваем текст (Web Speech API)
    speakText(text) {
        if ('speechSynthesis' in window) {
            const speech = new SpeechSynthesisUtterance();
            speech.text = text.replace(/<[^>]*>/g, ''); // Убираем HTML теги
            speech.lang = 'ru-RU';
            speech.rate = 0.8;
            window.speechSynthesis.speak(speech);
        } else {
            alert('Ваш браузер не поддерживает озвучку текста');
        }
    }

    // Цикл анимации
    animate() {
        requestAnimationFrame(() => this.animate());
        
        // Медленное автоматическое вращение, если не dragging
        if (!this.isRotating) {
            this.scene.rotation.y += 0.002;
        }
        
        this.renderer.render(this.scene, this.camera);
    }
}

// Запускаем приложение когда страница загрузится
window.addEventListener('DOMContentLoaded', () => {
    new FashionMuseum();
});