// ==================== 游戏配置 ====================
const CONFIG = {
    platform: { size: 20, height: 0.5 },
    train: { 
        size: 0.8, 
        speed: 0.08, 
        turnSpeed: 8.0,
        colors: {
            head: 0xff3333,
            body: 0x3366ff
        }
    },
    fuel: { 
        size: 0.6, 
        color: 0xffcc00,
        particleColor: 0xffff00
    },
    camera: { 
        distance: 15, 
        height: 12, 
        followSpeed: 0.05 
    }
};

// ==================== 全局变量 ====================
let scene, camera, renderer, platform;
let train = []; // 火车车厢数组
let direction = new THREE.Vector3(0, 0, -1); // 当前方向
let targetDirection = new THREE.Vector3(0, 0, -1); // 目标方向
let fuel; // 当前燃料块
let score = 0;
let gameRunning = false;
let lastTime = 0;
let particles = [];

// ==================== 初始化场景 ====================
function initScene() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb);
    scene.fog = new THREE.Fog(0x87ceeb, 10, 50);

    // 相机设置
    camera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.set(0, CONFIG.camera.height, CONFIG.camera.distance);
    camera.lookAt(0, 0, 0);

    // 渲染器设置
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.getElementById('game-container').appendChild(renderer.domElement);

    // 光照
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 20, 10);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 50;
    directionalLight.shadow.camera.left = -30;
    directionalLight.shadow.camera.right = 30;
    directionalLight.shadow.camera.top = 30;
    directionalLight.shadow.camera.bottom = -30;
    scene.add(directionalLight);

    // 创建平台
    createPlatform();
    
    // 创建边界墙
    createWalls();

    // 窗口调整
    window.addEventListener('resize', onWindowResize);
}

// ==================== 创建平台 ====================
function createPlatform() {
    const geometry = new THREE.BoxGeometry(
        CONFIG.platform.size,
        CONFIG.platform.height,
        CONFIG.platform.size
    );
    const material = new THREE.MeshStandardMaterial({
        color: 0x228b22,
        roughness: 0.8,
        metalness: 0.2
    });
    platform = new THREE.Mesh(geometry, material);
    platform.receiveShadow = true;
    platform.position.y = -CONFIG.platform.height / 2;
    scene.add(platform);

    // 添加网格线
    const gridHelper = new THREE.GridHelper(
        CONFIG.platform.size,
        20,
        0x000000,
        0x444444
    );
    gridHelper.position.y = 0.01;
    scene.add(gridHelper);
}

// ==================== 创建边界墙 ====================
function createWalls() {
    const wallHeight = 2;
    const wallThickness = 0.2;
    const halfSize = CONFIG.platform.size / 2;
    const wallMaterial = new THREE.MeshStandardMaterial({
        color: 0xff6b6b,
        transparent: true,
        opacity: 0.7,
        roughness: 0.5
    });

    // 四面墙
    const walls = [
        { x: 0, z: halfSize, width: CONFIG.platform.size, depth: wallThickness },
        { x: 0, z: -halfSize, width: CONFIG.platform.size, depth: wallThickness },
        { x: halfSize, z: 0, width: wallThickness, depth: CONFIG.platform.size },
        { x: -halfSize, z: 0, width: wallThickness, depth: CONFIG.platform.size }
    ];

    walls.forEach(wall => {
        const geometry = new THREE.BoxGeometry(wall.width, wallHeight, wall.depth);
        const mesh = new THREE.Mesh(geometry, wallMaterial);
        mesh.position.set(wall.x, wallHeight / 2, wall.z);
        mesh.castShadow = true;
        scene.add(mesh);
    });
}

// ==================== 初始化火车 ====================
function initTrain() {
    // 清空旧火车
    train.forEach(segment => scene.remove(segment));
    train = [];

    // 创建火车头
    const headGeometry = new THREE.BoxGeometry(
        CONFIG.train.size,
        CONFIG.train.size,
        CONFIG.train.size * 1.2
    );
    const headMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.train.colors.head,
        roughness: 0.3,
        metalness: 0.7
    });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.set(0, CONFIG.train.size / 2, 0);
    head.castShadow = true;
    scene.add(head);
    train.push(head);

    // 初始化两节车厢
    for (let i = 0; i < 2; i++) {
        addTrainSegment();
    }

    // 重置方向
    direction.set(0, 0, -1);
    targetDirection.set(0, 0, -1);
}

// ==================== 添加车厢 ====================
function addTrainSegment() {
    const geometry = new THREE.BoxGeometry(
        CONFIG.train.size * 0.9,
        CONFIG.train.size * 0.9,
        CONFIG.train.size * 0.9
    );
    const material = new THREE.MeshStandardMaterial({
        color: CONFIG.train.colors.body,
        roughness: 0.4,
        metalness: 0.6
    });
    const segment = new THREE.Mesh(geometry, material);
    
    if (train.length > 0) {
        const last = train[train.length - 1];
        segment.position.copy(last.position);
        // 新车厢暂时和最后一节重叠，下一帧会自动拉开
    } else {
        segment.position.set(0, CONFIG.train.size / 2, CONFIG.train.size);
    }
    
    segment.castShadow = true;
    scene.add(segment);
    train.push(segment);
}

// ==================== 生成燃料块 ====================
function spawnFuel() {
    if (fuel) scene.remove(fuel);

    const geometry = new THREE.BoxGeometry(
        CONFIG.fuel.size,
        CONFIG.fuel.size,
        CONFIG.fuel.size
    );
    const material = new THREE.MeshStandardMaterial({
        color: CONFIG.fuel.color,
        emissive: CONFIG.fuel.color,
        emissiveIntensity: 0.5,
        roughness: 0.2,
        metalness: 0.8
    });
    fuel = new THREE.Mesh(geometry, material);
    fuel.castShadow = true;

    // 随机位置（避开火车）
    let validPosition = false;
    let attempts = 0;
    while (!validPosition && attempts < 100) {
        const range = CONFIG.platform.size / 2 - 2;
        fuel.position.set(
            Math.floor(Math.random() * range * 2 - range),
            CONFIG.fuel.size / 2,
            Math.floor(Math.random() * range * 2 - range)
        );

        validPosition = train.every(segment => 
            segment.position.distanceTo(fuel.position) > 2
        );
        attempts++;
    }

    scene.add(fuel);
}

// ==================== 粒子系统 ====================
function createParticle(position, color) {
    const geometry = new THREE.SphereGeometry(0.1, 8, 8);
    const material = new THREE.MeshBasicMaterial({ color: color });
    const particle = new THREE.Mesh(geometry, material);
    
    particle.position.copy(position);
    particle.velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 0.2,
        Math.random() * 0.3 + 0.2,
        (Math.random() - 0.5) * 0.2
    );
    particle.life = 1.0;
    
    scene.add(particle);
    particles.push(particle);
}

function updateParticles(deltaTime) {
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.position.add(p.velocity.clone().multiplyScalar(deltaTime * 10));
        p.velocity.y -= deltaTime * 2; // 重力
        p.life -= deltaTime * 2;
        
        p.material.opacity = p.life;
        p.material.transparent = true;
        
        if (p.life <= 0) {
            scene.remove(p);
            particles.splice(i, 1);
        }
    }
}

// ==================== 输入控制 ====================
function setupControls() {
    document.addEventListener('keydown', (e) => {
        if (!gameRunning) return;

        switch(e.key) {
            case 'ArrowUp':
            case 'w':
            case 'W':
                targetDirection.set(0, 0, -1);
                break;
            case 'ArrowDown':
            case 's':
            case 'S':
                targetDirection.set(0, 0, 1);
                break;
            case 'ArrowLeft':
            case 'a':
            case 'A':
                targetDirection.set(-1, 0, 0);
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                targetDirection.set(1, 0, 0);
                break;
        }
    });
}

// ==================== 更新火车位置 ====================
function updateTrain(deltaTime) {
    if (!gameRunning) return;

    // 平滑转向
    direction.lerp(targetDirection, CONFIG.train.turnSpeed * deltaTime);
    direction.normalize();

    // 保存旧位置
    const oldPositions = train.map(segment => segment.position.clone());

    // 移动火车头
    const head = train[0];
    const moveVector = direction.clone().multiplyScalar(CONFIG.train.speed);
    head.position.add(moveVector);

    // 火车头旋转朝向
    const angle = Math.atan2(direction.x, direction.z);
    head.rotation.y = -angle;

    // 车厢跟随
    for (let i = 1; i < train.length; i++) {
        train[i].position.copy(oldPositions[i - 1]);
        
        // 车厢旋转朝向前一节
        if (i < train.length) {
            const toNext = new THREE.Vector3()
                .subVectors(oldPositions[i - 1], train[i].position)
                .normalize();
            train[i].rotation.y = -Math.atan2(toNext.x, toNext.z);
        }
    }

    // 生成烟雾粒子
    if (Math.random() < 0.3) {
        createParticle(
            head.position.clone().add(new THREE.Vector3(0, 0.5, 0.5)),
            0x888888
        );
    }

    // 检测碰撞
    checkCollisions();
}

// ==================== 碰撞检测 ====================
function checkCollisions() {
    const head = train[0];
    const halfSize = CONFIG.platform.size / 2 - 0.5;

    // 撞墙
    if (Math.abs(head.position.x) > halfSize || 
        Math.abs(head.position.z) > halfSize) {
        gameOver();
        return;
    }

    // 撞自己
    // 计算安全距离：忽略紧跟在车头后面的车厢（因为它们在物理上是重叠或紧挨着的）
    // 速度越慢，单位时间内移动距离越短，需要的安全缓冲节数就越多
    const safeZone = Math.ceil(CONFIG.train.size / CONFIG.train.speed) + 2;
    
    for (let i = safeZone; i < train.length; i++) {
        if (head.position.distanceTo(train[i].position) < CONFIG.train.size * 0.8) {
            gameOver();
            return;
        }
    }

    // 吃到燃料
    if (fuel && head.position.distanceTo(fuel.position) < CONFIG.train.size) {
        collectFuel();
    }
}

// ==================== 收集燃料 ====================
function collectFuel() {
    score += 10;
    document.getElementById('score').textContent = score;

    // 粒子爆炸效果
    for (let i = 0; i < 10; i++) {
        createParticle(fuel.position.clone(), CONFIG.fuel.particleColor);
    }

    addTrainSegment();
    spawnFuel();
}

// ==================== 更新相机 ====================
function updateCamera() {
    if (train.length === 0) return;

    const head = train[0];
    const targetCameraPos = new THREE.Vector3(
        head.position.x,
        head.position.y + CONFIG.camera.height,
        head.position.z + CONFIG.camera.distance
    );

    camera.position.lerp(targetCameraPos, CONFIG.camera.followSpeed);
    camera.lookAt(head.position.x, head.position.y, head.position.z);
}

// ==================== 动画循环 ====================
function animate(currentTime) {
    requestAnimationFrame(animate);

    const deltaTime = (currentTime - lastTime) / 1000;
    lastTime = currentTime;

    if (gameRunning) {
        updateTrain(deltaTime);
        updateCamera();
        updateParticles(deltaTime);
    }

    // 燃料旋转动画
    if (fuel) {
        fuel.rotation.y += deltaTime * 2;
        fuel.position.y = CONFIG.fuel.size / 2 + Math.sin(currentTime * 0.003) * 0.2;
    }

    renderer.render(scene, camera);
}

// ==================== 游戏控制 ====================
function startGame() {
    score = 0;
    document.getElementById('score').textContent = score;
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('game-over-screen').classList.add('hidden');

    initTrain();
    spawnFuel();
    gameRunning = true;
}

function gameOver() {
    gameRunning = false;
    document.getElementById('final-score').textContent = score;
    document.getElementById('game-over-screen').classList.remove('hidden');
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// ==================== 初始化 ====================
initScene();
setupControls();
animate(0);

// 按钮事件
document.getElementById('start-btn').addEventListener('click', startGame);
document.getElementById('restart-btn').addEventListener('click', startGame);