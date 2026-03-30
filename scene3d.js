// Wrap in a global function so it can be called exactly when the user starts
window.startCollapseAnimation = function () {
    const container = document.getElementById('canvas-container');

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0a);
    scene.fog = new THREE.FogExp2(0x0a0a0a, 0.02);

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 15, 50);
    camera.lookAt(0, 10, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 1.2);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(20, 40, 20);
    dirLight.castShadow = true;

    // Shadow tuning
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 100;
    scene.add(dirLight);

    const redAlertLight = new THREE.PointLight(0xff2020, 0, 100); // Intensity 0 initially
    redAlertLight.position.set(0, 15, 10);
    scene.add(redAlertLight);

    // Ground Plane
    const groundGeometry = new THREE.PlaneGeometry(300, 300);
    const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Building Group
    const buildingGroup = new THREE.Group();
    scene.add(buildingGroup);

    // Safe wing (Left side)
    const safeWingGeo = new THREE.BoxGeometry(25, 40, 20);
    const safeWingMat = new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.7 });
    const safeWing = new THREE.Mesh(safeWingGeo, safeWingMat);
    safeWing.position.set(-15, 20, 0);
    safeWing.castShadow = true;
    safeWing.receiveShadow = true;
    buildingGroup.add(safeWing);

    // Center connector
    const centerGeo = new THREE.BoxGeometry(10, 20, 15);
    const centerMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
    const center = new THREE.Mesh(centerGeo, centerMat);
    center.position.set(2.5, 10, 0);
    center.castShadow = true;
    buildingGroup.add(center);

    // Collapsing wing (Right side) made of stacked blocks
    const debrisBlocks = [];
    const blockMat = new THREE.MeshStandardMaterial({ color: 0x444444, roughness: 0.8 });

    for (let x = 0; x < 4; x++) {
        for (let y = 0; y < 8; y++) {
            for (let z = 0; z < 3; z++) {
                const blockGeo = new THREE.BoxGeometry(4.8, 4.8, 4.8);
                const block = new THREE.Mesh(blockGeo, blockMat);

                block.position.set(10 + x * 5, 2.4 + y * 5, -5 + z * 5);
                block.castShadow = true;
                buildingGroup.add(block);

                debrisBlocks.push({
                    mesh: block,
                    velocity: new THREE.Vector3(0, 0, 0),
                    angularVelocity: new THREE.Vector3(
                        (Math.random() - 0.5) * 0.1,
                        (Math.random() - 0.5) * 0.1,
                        (Math.random() - 0.5) * 0.1
                    ),
                    falling: false,
                    // Different fall delays to stagger the collapse
                    delay: (x * 200) + (y * 50) + (Math.random() * 800)
                });
            }
        }
    }

    // Dust Particle System
    const dustCount = 3000;
    const dustGeometry = new THREE.BufferGeometry();
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount * 3; i++) {
        dustPositions[i] = (Math.random() - 0.5) * 60;
    }
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMaterial = new THREE.PointsMaterial({
        color: 0xaaaaaa,
        size: 0.8,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });
    const dustSystem = new THREE.Points(dustGeometry, dustMaterial);
    dustSystem.position.set(15, 0, 0); // Position under the right wing
    scene.add(dustSystem);

    // Animation Config
    let startTime = Date.now();
    const gravity = -0.06;
    let shakeIntensity = 0;

    // Window Resize handling
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Main render loop
    function animate() {
        // If we transitioned out of page-1, we stop animating to save CPU
        if (document.getElementById('page-1').classList.contains('hidden')) {
            return;
        }

        requestAnimationFrame(animate);

        const elapsed = Date.now() - startTime;

        // Quake build up phase (0-3 seconds)
        if (elapsed < 3000) {
            shakeIntensity = (elapsed / 3000) * 1.5; // Increases linearly
        } else {
            // Collapse phase (> 3 seconds)
            shakeIntensity = Math.max(0.1, shakeIntensity - 0.02); // Fade shake, keep minimal rumble

            // Pulse Red light like an alarm (sine wave)
            redAlertLight.intensity = (Math.sin(elapsed * 0.005) + 1) * 3;

            // Fade in and animate dust
            if (dustMaterial.opacity < 0.5) {
                dustMaterial.opacity += 0.005;
            }

            const positionAtt = dustGeometry.attributes.position;
            const posArray = positionAtt.array;
            for (let i = 1; i < dustCount * 3; i += 3) {
                posArray[i] += 0.05; // Move Y up slowly

                // Reset to ground if too high or out of bounds
                if (posArray[i] > 30) {
                    posArray[i] = (Math.random() * 2);
                }
            }
            positionAtt.needsUpdate = true;

            // Animate debris blocks based on timer
            const collapseElapsed = elapsed - 3000;
            debrisBlocks.forEach(b => {
                if (!b.falling && collapseElapsed > b.delay) {
                    b.falling = true;
                    // Initial break thrust rightwards slightly
                    b.velocity.x = (Math.random() * 0.2);
                }

                if (b.falling) {
                    b.velocity.y += gravity;
                    b.mesh.position.add(b.velocity);
                    b.mesh.rotation.x += b.angularVelocity.x;
                    b.mesh.rotation.y += b.angularVelocity.y;
                    b.mesh.rotation.z += b.angularVelocity.z;

                    // Floor collision logic
                    if (b.mesh.position.y < 2.4) {
                        b.mesh.position.y = 2.4; // Fix at ground level
                        b.velocity.y *= -0.4; // Bounce
                        b.velocity.x *= 0.5; // Friction
                        b.velocity.z *= 0.5;
                        b.angularVelocity.multiplyScalar(0.7);

                        // Push outward slightly on bounce (explosion effect)
                        if (Math.abs(b.velocity.y) > 0.2) {
                            b.velocity.x += (Math.random() - 0.5) * 0.5;
                            b.velocity.z += (Math.random() - 0.5) * 0.5;
                        }
                    }
                }
            });
        }

        // Apply camera quake relative to base position
        camera.position.x = 0 + (Math.random() - 0.5) * shakeIntensity;
        camera.position.y = 15 + (Math.random() - 0.5) * shakeIntensity;

        // Slight cinematic slow pan backwards
        if (elapsed > 3000) {
            camera.position.z += 0.005;
        }

        camera.lookAt(0, 10, 0);
        renderer.render(scene, camera);
    }

    animate();
};
