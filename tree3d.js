const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 0.5, 6);

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.getElementById('tree-container').appendChild(renderer.domElement);

const sceneGroup = new THREE.Group();
scene.add(sceneGroup);

function makeMaterial() {
    return new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9, side: THREE.DoubleSide });
}

// --- Le livre (deux pages qui s'ouvrent en "V") ---
const pageGeo = new THREE.BoxGeometry(1.6, 0.05, 2.2);
const leftPage = new THREE.Mesh(pageGeo, makeMaterial());
leftPage.position.set(-0.8, -1.5, 0);
leftPage.rotation.z = 0.25;
sceneGroup.add(leftPage);

const rightPage = new THREE.Mesh(pageGeo, makeMaterial());
rightPage.position.set(0.8, -1.5, 0);
rightPage.rotation.z = -0.25;
sceneGroup.add(rightPage);

// --- Faisceau de lumière qui émane du livre ---
const beamGeo = new THREE.ConeGeometry(1.4, 3.2, 32, 1, true);
const beamMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.12,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
});
const beam = new THREE.Mesh(beamGeo, beamMat);
beam.position.set(0, 0.1, 0);
beam.rotation.x = Math.PI; // pointe vers le bas, large vers le haut
sceneGroup.add(beam);

// Deuxième faisceau plus fin et plus lumineux au centre
const beamGeo2 = new THREE.ConeGeometry(0.7, 3.2, 32, 1, true);
const beamMat2 = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.15,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
});
const beam2 = new THREE.Mesh(beamGeo2, beamMat2);
beam2.position.set(0, 0.1, 0);
beam2.rotation.x = Math.PI;
sceneGroup.add(beam2);

// --- Silhouettes qui sortent du livre ---
function makeFoxShape() {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.4);
    shape.lineTo(-0.25, 0.55); shape.lineTo(-0.2, 0.25); // oreille gauche
    shape.lineTo(-0.35, 0.1); shape.lineTo(-0.15, -0.05);
    shape.lineTo(-0.3, -0.35); shape.lineTo(0, -0.15); // museau
    shape.lineTo(0.3, -0.35); shape.lineTo(0.15, -0.05);
    shape.lineTo(0.35, 0.1); shape.lineTo(0.2, 0.25);
    shape.lineTo(0.25, 0.55); // oreille droite
    shape.lineTo(0, 0.4);
    return shape;
}

function makeBirdShape() {
    const shape = new THREE.Shape();
    shape.moveTo(-0.4, 0);
    shape.quadraticCurveTo(-0.2, 0.3, 0, 0.1);
    shape.quadraticCurveTo(0.15, 0.25, 0.4, 0.15);
    shape.quadraticCurveTo(0.15, 0.05, 0.1, -0.1);
    shape.quadraticCurveTo(0, 0, -0.4, 0);
    return shape;
}

function makeMoonShape() {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, 0.3, Math.PI * 0.4, Math.PI * 1.6, false);
    shape.absarc(0.12, 0, 0.28, Math.PI * 1.55, Math.PI * 0.45, true);
    return shape;
}

const shapeMakers = [makeFoxShape, makeBirdShape, makeMoonShape, makeBirdShape, makeFoxShape];
const floatingShapes = [];

shapeMakers.forEach((maker, i) => {
    const geo = new THREE.ExtrudeGeometry(maker(), { depth: 0.05, bevelEnabled: false });
    const mesh = new THREE.Mesh(geo, makeMaterial());
    const angle = (i / shapeMakers.length) * Math.PI * 2;
    mesh.userData = {
        baseAngle: angle,
        radius: 1.3 + Math.random() * 0.6,
        speed: 0.3 + Math.random() * 0.2,
        floatOffset: Math.random() * 10,
        scale: 0.9 + Math.random() * 0.6
    };
    mesh.scale.setScalar(mesh.userData.scale);
    sceneGroup.add(mesh);
    floatingShapes.push(mesh);
});

const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    sceneGroup.rotation.y = Math.sin(t * 0.15) * 0.3;

    floatingShapes.forEach(shape => {
        const d = shape.userData;
        const angle = d.baseAngle + t * d.speed * 0.3;
        shape.position.x = Math.cos(angle) * d.radius;
        shape.position.z = Math.sin(angle) * d.radius * 0.5;
        shape.position.y = -0.5 + Math.sin(t * 0.5 + d.floatOffset) * 0.4 + 0.5;
        shape.rotation.y = angle + Math.PI / 2;
        shape.lookAt(camera.position);
    });

    const hue = (Math.sin(t * 0.25) + 1) / 2;
    const color = new THREE.Color().setHSL(0.55 + hue * 0.2, 0.85, 0.6);
    sceneGroup.traverse(obj => {
        if (obj.material && obj !== beam && obj !== beam2) obj.material.color = color;
    });

    beamMat.opacity = 0.1 + Math.sin(t * 1.2) * 0.04;
    beamMat2.opacity = 0.12 + Math.sin(t * 1.5) * 0.05;

    renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});