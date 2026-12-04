// ==========================================
// LAST MAN STANDING 3D
// BLACK FLASH EDITION
// ==========================================

let scene, camera, renderer;
let player1, player2;

let keys = {};
let particles = [];
let effects = [];

let gameRunning = false;
let gameOver = false;

let startTime = 0;
let elapsedTime = 0;

let cameraShake = 0;

const gameContainer = document.getElementById("game-container");
const overlay = document.getElementById("overlay");
const startButton = document.getElementById("startButton");


// ==========================================
// CREATE 3D SCENE
// ==========================================

function setup() {

    scene = new THREE.Scene();

    scene.background = new THREE.Color(0x070812);
    scene.fog = new THREE.Fog(0x070812, 30, 70);

    camera = new THREE.PerspectiveCamera(
        60,
        gameContainer.clientWidth / gameContainer.clientHeight,
        0.1,
        1000
    );

    camera.position.set(0, 22, 26);
    camera.lookAt(0, 0, 0);

    renderer = new THREE.WebGLRenderer({
        antialias: true
    });

    renderer.setSize(
        gameContainer.clientWidth,
        gameContainer.clientHeight
    );

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

    renderer.shadowMap.enabled = true;

    gameContainer.appendChild(renderer.domElement);

    // Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.7));

    const sun = new THREE.DirectionalLight(0xffffff, 1.5);

    sun.position.set(10, 20, 10);
    sun.castShadow = true;

    scene.add(sun);

    const redLight = new THREE.PointLight(0xff0000, 3, 30);
    redLight.position.set(-10, 5, 0);
    scene.add(redLight);

    const blueLight = new THREE.PointLight(0x0088ff, 3, 30);
    blueLight.position.set(10, 5, 0);
    scene.add(blueLight);

    createArena();

    player1 = createPlayer(-5, 0, 0xff2222, "PLAYER 1");
    player2 = createPlayer(5, 0, 0x0088ff, "PLAYER 2");

    scene.add(player1.group);
    scene.add(player2.group);

    window.addEventListener("resize", resizeGame);

    animate();
}


// ==========================================
// ARENA
// ==========================================

function createArena() {

    const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(30, 30),
        new THREE.MeshStandardMaterial({
            color: 0x111827,
            metalness: 0.4,
            roughness: 0.6
        })
    );

    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;

    scene.add(floor);

    const grid = new THREE.GridHelper(
        30,
        30,
        0x00eaff,
        0x26364a
    );

    grid.position.y = 0.03;

    scene.add(grid);

    // Walls
    makeWall(0, 1, -15, 30, 2, 0.5, 0x0088ff);
    makeWall(0, 1, 15, 30, 2, 0.5, 0xff2222);
    makeWall(-15, 1, 0, 0.5, 2, 30, 0x0088ff);
    makeWall(15, 1, 0, 0.5, 2, 30, 0xff2222);

    // Center ring
    const ring = new THREE.Mesh(
        new THREE.RingGeometry(3, 3.15, 64),
        new THREE.MeshBasicMaterial({
            color: 0x00eaff,
            side: THREE.DoubleSide
        })
    );

    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.04;

    scene.add(ring);

    // Center symbol
    const center = new THREE.Mesh(
        new THREE.CircleGeometry(3, 64),
        new THREE.MeshBasicMaterial({
            color: 0x101b30,
            side: THREE.DoubleSide
        })
    );

    center.rotation.x = -Math.PI / 2;
    center.position.y = 0.02;

    scene.add(center);

    // Pillars
    for (let x of [-13, 13]) {
        for (let z of [-13, 13]) {

            const pillar = new THREE.Mesh(
                new THREE.BoxGeometry(1, 4, 1),
                new THREE.MeshStandardMaterial({
                    color: 0x222b40,
                    emissive: 0x001133
                })
            );

            pillar.position.set(x, 2, z);
            pillar.castShadow = true;

            scene.add(pillar);
        }
    }
}

function makeWall(x, y, z, w, h, d, color) {

    const wall = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({
            color: 0x101827,
            emissive: color,
            emissiveIntensity: 0.5
        })
    );

    wall.position.set(x, y, z);

    scene.add(wall);
}


// ==========================================
// CREATE FIGHTER
// ==========================================

function createPlayer(x, z, color, name) {

    const group = new THREE.Group();

    const material = new THREE.MeshStandardMaterial({
        color: color,
        roughness: 0.35,
        metalness: 0.3,
        emissive: color,
        emissiveIntensity: 0.2
    });

    const dark = new THREE.MeshStandardMaterial({
        color: 0x111111
    });

    // Body
    const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.75, 1.5, 16),
        material
    );

    body.position.y = 1.5;
    body.castShadow = true;
    group.add(body);

    // Head
    const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.5, 20, 20),
        material
    );

    head.position.y = 2.55;
    head.castShadow = true;
    group.add(head);

    // Helmet
    const helmet = new THREE.Mesh(
        new THREE.SphereGeometry(0.55, 20, 16, 0, Math.PI * 2, 0, Math.PI / 2),
        dark
    );

    helmet.position.y = 2.65;
    group.add(helmet);

    // Eyes
    const eyes = new THREE.MeshBasicMaterial({
        color: 0xffffff
    });

    const eye1 = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 8, 8),
        eyes
    );

    eye1.position.set(-0.18, 2.6, 0.42);
    group.add(eye1);

    const eye2 = eye1.clone();
    eye2.position.x = 0.18;
    group.add(eye2);

    // Arms
    const armGeometry = new THREE.CylinderGeometry(
        0.2, 0.25, 0.9, 12
    );

    const leftArm = new THREE.Mesh(armGeometry, material);
    leftArm.position.set(-0.75, 1.55, 0);
    group.add(leftArm);

    const rightArm = new THREE.Mesh(armGeometry, material);
    rightArm.position.set(0.75, 1.55, 0);
    group.add(rightArm);

    // Legs
    const legGeometry = new THREE.CylinderGeometry(
        0.22, 0.28, 0.8, 12
    );

    const leftLeg = new THREE.Mesh(legGeometry, dark);
    leftLeg.position.set(-0.3, 0.5, 0);
    group.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeometry, dark);
    rightLeg.position.set(0.3, 0.5, 0);
    group.add(rightLeg);

    // Player ring
    const playerRing = new THREE.Mesh(
        new THREE.RingGeometry(0.8, 0.95, 32),
        new THREE.MeshBasicMaterial({
            color: color,
            side: THREE.DoubleSide
        })
    );

    playerRing.rotation.x = -Math.PI / 2;
    playerRing.position.y = 0.05;

    group.add(playerRing);

    // Black Flash aura
    const aura = new THREE.Mesh(
        new THREE.SphereGeometry(1.5, 16, 16),
        new THREE.MeshBasicMaterial({
            color: 0xff0000,
            transparent: true,
            opacity: 0.15,
            wireframe: true
        })
    );

    aura.position.y = 1.5;
    aura.visible = false;

    group.add(aura);

    group.position.set(x, 0, z);

    return {
        group,
        body,
        head,
        leftArm,
        rightArm,
        leftLeg,
        rightLeg,
        aura,

        name,
        color,

        health: 100,
        speed: 0.12,

        cooldown: 0,
        attackTime: 0,

        formTime: 0,

        knockX: 0,
        knockZ: 0
    };
}


// ==========================================
// START GAME
// ==========================================

function startGame() {

    player1.health = 100;
    player2.health = 100;

    player1.group.position.set(-5, 0, 0);
    player2.group.position.set(5, 0, 0);

    player1.cooldown = 0;
    player2.cooldown = 0;

    player1.formTime = 0;
    player2.formTime = 0;

    player1.attackTime = 0;
    player2.attackTime = 0;

    player1.knockX = 0;
    player1.knockZ = 0;

    player2.knockX = 0;
    player2.knockZ = 0;

    player1.aura.visible = false;
    player2.aura.visible = false;

    particles.forEach(p => scene.remove(p.mesh));
    effects.forEach(e => scene.remove(e.mesh));

    particles = [];
    effects = [];

    elapsedTime = 0;
    startTime = Date.now();

    gameRunning = true;
    gameOver = false;

    keys = {};

    updateHealth();

    overlay.style.display = "none";
}

startButton.addEventListener("click", startGame);


// ==========================================
// MOVEMENT
// ==========================================

function movePlayer(player, up, down, left, right) {

    if (!gameRunning) return;

    let dx = 0;
    let dz = 0;

    if (keys[up]) dz -= 1;
    if (keys[down]) dz += 1;
    if (keys[left]) dx -= 1;
    if (keys[right]) dx += 1;

    if (dx !== 0 && dz !== 0) {
        dx *= 0.707;
        dz *= 0.707;
    }

    player.group.position.x += dx * player.speed;
    player.group.position.z += dz * player.speed;

    player.group.position.x = THREE.MathUtils.clamp(
        player.group.position.x, -13, 13
    );

    player.group.position.z = THREE.MathUtils.clamp(
        player.group.position.z, -13, 13
    );

    if (dx !== 0 || dz !== 0) {

        player.leftLeg.rotation.x =
            Math.sin(Date.now() * 0.015) * 0.5;

        player.rightLeg.rotation.x =
            -Math.sin(Date.now() * 0.015) * 0.5;

    } else {

        player.leftLeg.rotation.x = 0;
        player.rightLeg.rotation.x = 0;
    }
}


// ==========================================
// NORMAL ATTACK + BLACK FLASH
// ==========================================

function attack(attacker, target) {

    if (!gameRunning) return;
    if (attacker.cooldown > 0) return;

    attacker.cooldown = 35;
    attacker.attackTime = 15;

    const distance = attacker.group.position.distanceTo(
        target.group.position
    );

    if (distance > 2.8) return;

    // Black Flash chance
    let blackFlash =
        attacker.formTime > 0 ||
        Math.random() < 0.22;

    let damage = blackFlash ? 40 : 20;

    target.health -= damage;

    let dx =
        target.group.position.x -
        attacker.group.position.x;

    let dz =
        target.group.position.z -
        attacker.group.position.z;

    let length = Math.sqrt(dx * dx + dz * dz) || 1;

    let knockback = blackFlash ? 1.2 : 0.5;

    target.knockX = (dx / length) * knockback;
    target.knockZ = (dz / length) * knockback;

    if (blackFlash) {

        createBlackFlash(
            target.group.position.x,
            target.group.position.z
        );

        cameraShake = 1.3;

    } else {

        createHitParticles(
            target.group.position.x,
            target.group.position.z,
            attacker.color
        );
    }

    updateHealth();

    if (target.health <= 0) {

        target.health = 0;

        endGame(attacker.name + " WINS!");
    }
}


// ==========================================
// BLACK FLASH FORM
// ==========================================

function activateBlackFlashForm(player) {

    if (!gameRunning) return;
    if (player.formTime > 0) return;

    // Five-second form
    player.formTime = 300;

    player.aura.visible = true;

    player.aura.material.color.set(0xff0000);

    createBlackFlash(
        player.group.position.x,
        player.group.position.z
    );

    cameraShake = 0.7;
}


// ==========================================
// BLACK FLASH EFFECT
// ==========================================

function createBlackFlash(x, z) {

    // Black explosion
    const explosion = new THREE.Mesh(
        new THREE.SphereGeometry(0.8, 16, 16),
        new THREE.MeshBasicMaterial({
            color: 0x050505,
            transparent: true,
            opacity: 0.9
        })
    );

    explosion.position.set(x, 1.5, z);

    scene.add(explosion);

    effects.push({
        mesh: explosion,
        life: 20,
        type: "explosion"
    });

    // Red ring
    const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.5, 0.8, 32),
        new THREE.MeshBasicMaterial({
            color: 0xff0000,
            side: THREE.DoubleSide,
            transparent: true
        })
    );

    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, 0.1, z);

    scene.add(ring);

    effects.push({
        mesh: ring,
        life: 25,
        type: "ring"
    });

    // Black/red particles
    createHitParticles(x, z, 0xff0000);
    createHitParticles(x, z, 0x050505);
    createHitParticles(x, z, 0xffffff);

    // Lightning
    createLightning(x, z);

    // Screen flash
    flashScreen();
}


// ==========================================
// LIGHTNING
// ==========================================

function createLightning(x, z) {

    for (let i = 0; i < 8; i++) {

        let points = [];

        points.push(
            new THREE.Vector3(x, 1.5, z)
        );

        points.push(
            new THREE.Vector3(
                x + (Math.random() - 0.5) * 2,
                3,
                z + (Math.random() - 0.5) * 2
            )
        );

        points.push(
            new THREE.Vector3(
                x + (Math.random() - 0.5) * 4,
                0.5,
                z + (Math.random() - 0.5) * 4
            )
        );

        let geometry = new THREE.BufferGeometry()
            .setFromPoints(points);

        let line = new THREE.Line(
            geometry,
            new THREE.LineBasicMaterial({
                color: i % 2 === 0 ? 0xff0000 : 0xffffff
            })
        );

        scene.add(line);

        effects.push({
            mesh: line,
            life: 12,
            type: "lightning"
        });
    }
}


// ==========================================
// SCREEN FLASH
// ==========================================

function flashScreen() {

    let flash = document.getElementById("blackFlashScreen");

    if (!flash) {

        flash = document.createElement("div");

        flash.id = "blackFlashScreen";

        flash.style.position = "fixed";
        flash.style.inset = "0";
        flash.style.background = "white";
        flash.style.opacity = "0";
        flash.style.pointerEvents = "none";
        flash.style.zIndex = "1000";

        document.body.appendChild(flash);
    }

    flash.style.transition = "none";
    flash.style.opacity = "0.8";

    setTimeout(() => {
        flash.style.transition = "opacity 0.3s";
        flash.style.opacity = "0";
    }, 40);
}


// ==========================================
// HIT PARTICLES
// ==========================================

function createHitParticles(x, z, color) {

    for (let i = 0; i < 20; i++) {

        let particle = new THREE.Mesh(
            new THREE.SphereGeometry(
                Math.random() * 0.12 + 0.05,
                8,
                8
            ),
            new THREE.MeshBasicMaterial({
                color: color
            })
        );

        particle.position.set(x, 1.5, z);

        scene.add(particle);

        particles.push({
            mesh: particle,
            vx: (Math.random() - 0.5) * 0.6,
            vy: Math.random() * 0.5,
            vz: (Math.random() - 0.5) * 0.6,
            life: 30
        });
    }
}


// ==========================================
// UPDATE PARTICLES
// ==========================================

function updateParticles() {

    for (let i = particles.length - 1; i >= 0; i--) {

        let p = particles[i];

        p.mesh.position.x += p.vx;
        p.mesh.position.y += p.vy;
        p.mesh.position.z += p.vz;

        p.vy -= 0.01;

        p.life--;

        if (p.life <= 0) {

            scene.remove(p.mesh);

            particles.splice(i, 1);
        }
    }
}


// ==========================================
// UPDATE EFFECTS
// ==========================================

function updateEffects() {

    for (let i = effects.length - 1; i >= 0; i--) {

        let e = effects[i];

        e.life--;

        if (e.type === "explosion") {
            e.mesh.scale.multiplyScalar(1.12);
            e.mesh.material.opacity -= 0.04;
        }

        if (e.type === "ring") {
            e.mesh.scale.multiplyScalar(1.12);
            e.mesh.material.opacity -= 0.04;
        }

        if (e.life <= 0) {

            scene.remove(e.mesh);

            effects.splice(i, 1);
        }
    }
}


// ==========================================
// HEALTH HUD
// ==========================================

function updateHealth() {

    document.getElementById("health1").style.width =
        player1.health + "%";

    document.getElementById("health2").style.width =
        player2.health + "%";

    document.getElementById("hp1").textContent =
        player1.health + " HP";

    document.getElementById("hp2").textContent =
        player2.health + " HP";
}


// ==========================================
// TIMER
// ==========================================

function updateTimer() {

    let seconds = Math.floor(
        (Date.now() - startTime) / 1000
    );

    let minutes = Math.floor(seconds / 60);
    let remaining = seconds % 60;

    document.getElementById("timer").textContent =
        String(minutes).padStart(2, "0") +
        ":" +
        String(remaining).padStart(2, "0");
}


// ==========================================
// WIN GAME
// ==========================================

function endGame(message) {

    gameRunning = false;
    gameOver = true;

    document.getElementById("overlay-title").textContent =
        message;

    document.getElementById("overlay-text").textContent =
        "The battle is over!";

    startButton.textContent = "PLAY AGAIN";

    overlay.style.display = "flex";
}


// ==========================================
// MAIN ANIMATION
// ==========================================

function animate() {

    requestAnimationFrame(animate);

    if (gameRunning) {

        movePlayer(
            player1,
            "KeyW",
            "KeyS",
            "KeyA",
            "KeyD"
        );

        movePlayer(
            player2,
            "ArrowUp",
            "ArrowDown",
            "ArrowLeft",
            "ArrowRight"
        );

        // Face each other
        player1.group.lookAt(
            player2.group.position.x,
            0,
            player2.group.position.z
        );

        player2.group.lookAt(
            player1.group.position.x,
            0,
            player1.group.position.z
        );

        // Knockback
        player1.group.position.x += player1.knockX;
        player1.group.position.z += player1.knockZ;

        player2.group.position.x += player2.knockX;
        player2.group.position.z += player2.knockZ;

        player1.knockX *= 0.85;
        player1.knockZ *= 0.85;

        player2.knockX *= 0.85;
        player2.knockZ *= 0.85;

        // Attack animations
        if (player1.attackTime > 0) {
            player1.rightArm.rotation.x = -1.5;
            player1.attackTime--;
        } else {
            player1.rightArm.rotation.x = 0;
        }

        if (player2.attackTime > 0) {
            player2.rightArm.rotation.x = -1.5;
            player2.attackTime--;
        } else {
            player2.rightArm.rotation.x = 0;
        }

        // Cooldowns
        if (player1.cooldown > 0) player1.cooldown--;
        if (player2.cooldown > 0) player2.cooldown--;

        // Black Flash forms
        if (player1.formTime > 0) {
            player1.formTime--;
            player1.aura.visible = true;
        } else {
            player1.aura.visible = false;
        }

        if (player2.formTime > 0) {
            player2.formTime--;
            player2.aura.visible = true;
        } else {
            player2.aura.visible = false;
        }

        updateTimer();
    }

    updateParticles();
    updateEffects();

    // Camera shake
    if (cameraShake > 0) {

        camera.position.x =
            (Math.random() - 0.5) * cameraShake;

        camera.position.y =
            22 + (Math.random() - 0.5) * cameraShake;

        cameraShake *= 0.85;

    } else {

        camera.position.x = 0;
        camera.position.y = 22;
    }

    camera.position.z = 26;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
}


// ==========================================
// CONTROLS
// ==========================================

window.addEventListener("keydown", function (event) {

    keys[event.code] = true;

    // Prevent page scrolling
    if (
        event.code.startsWith("Arrow") ||
        event.code === "Enter"
    ) {
        event.preventDefault();
    }

    if (event.code === "KeyF") {
        attack(player1, player2);
    }

    if (event.code === "Enter") {
        attack(player2, player1);
    }

    // Black Flash transformations
    if (event.code === "KeyQ") {
        activateBlackFlashForm(player1);
    }

    if (event.code === "ShiftRight") {
        activateBlackFlashForm(player2);
    }
});


window.addEventListener("keyup", function (event) {
    keys[event.code] = false;
});

window.addEventListener("blur", function () {
    keys = {};
});


// ==========================================
// RESIZE
// ==========================================

function resizeGame() {

    camera.aspect =
        gameContainer.clientWidth /
        gameContainer.clientHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        gameContainer.clientWidth,
        gameContainer.clientHeight
    );
}


// ==========================================
// INITIALIZE
// ==========================================

setup();