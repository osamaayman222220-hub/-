/* CARAK 3D intro — integrated into the homepage hero */
(function () {
  'use strict';
  const canvas = document.getElementById('hero-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  let renderer, scene, camera, frameId;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const objects = {};

  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setClearColor(0x000000, 0);
  } catch (error) {
    console.warn('CARAK 3D intro unavailable:', error);
    const fallback = document.getElementById('hero-fallback');
    if (fallback) fallback.style.display = 'block';
    canvas.style.display = 'none';
    return;
  }

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(45, 1, 0.1, 60);
  camera.position.set(0, 0.3, 9);

  scene.add(new THREE.AmbientLight(0x9aabc8, 1.15));
  const key = new THREE.PointLight(0xffffff, 2, 35);
  key.position.set(4, 5, 7); scene.add(key);
  const red = new THREE.PointLight(0xe11d2e, 2.5, 35);
  red.position.set(-5, -1, 4); scene.add(red);
  const rim = new THREE.PointLight(0x3b82f6, 1.2, 35);
  rim.position.set(5, -3, -3); scene.add(rim);

  const mat = (color, metalness, roughness, emissive) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness, emissive: emissive || 0 });
  const metal = mat(0xc2c7d0, .78, .28);
  const dark = mat(0x101722, .35, .58);
  const redMat = mat(0xe11d2e, .55, .3, 0x260307);
  const gold = mat(0xfbbf24, .8, .3);
  const glass = mat(0x1a2540, .85, .14);
  const white = mat(0xe8ecf3, .4, .4);

  function box(w,h,d,material,x,y,z) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
    mesh.position.set(x || 0,y || 0,z || 0);
    return mesh;
  }
  function wheel(radius,width) {
    const group = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,width,28),dark);
    tire.rotation.x = Math.PI/2; group.add(tire);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius*.58,radius*.58,width*1.1,20),metal);
    hub.rotation.x = Math.PI/2; group.add(hub);
    return group;
  }
  function makeCar() {
    const g = new THREE.Group();
    g.add(box(3.4,.7,1.6,redMat,0,.55,0));
    g.add(box(1.8,.6,1.4,glass,-.2,1.15,0));
    g.add(box(.1,.18,.4,gold,1.72,.6,.5));
    g.add(box(.1,.18,.4,gold,1.72,.6,-.5));
    [[1.1,.85],[1.1,-.85],[-1.1,.85],[-1.1,-.85]].forEach(p=>{
      const w=wheel(.42,.3); w.position.set(p[0],.42,p[1]); g.add(w);
    });
    return g;
  }
  function makeDisc() {
    const g=new THREE.Group();
    let m=new THREE.Mesh(new THREE.CylinderGeometry(1.7,1.7,.22,64),metal);
    m.rotation.x=Math.PI/2; g.add(m);
    m=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,.5,40),metal);
    m.rotation.x=Math.PI/2; g.add(m);
    for(let i=0;i<12;i++){
      const a=i/12*Math.PI*2;
      m=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.26,16),dark);
      m.rotation.x=Math.PI/2; m.position.set(Math.cos(a)*1.2,Math.sin(a)*1.2,0); g.add(m);
    }
    g.add(new THREE.Mesh(new THREE.TorusGeometry(1.85,.2,16,40,1.3),redMat));
    return g;
  }
  function makeGear() {
    const g=new THREE.Group();
    const base=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.4,.45,48),metal);
    base.rotation.x=Math.PI/2; g.add(base);
    for(let i=0;i<16;i++){
      const a=i/16*Math.PI*2, tooth=box(.5,.45,.45,metal,Math.cos(a)*1.6,Math.sin(a)*1.6,0);
      tooth.rotation.z=a; g.add(tooth);
    }
    g.add(new THREE.Mesh(new THREE.TorusGeometry(.7,.14,16,40),gold));
    return g;
  }
  function makeSpring() {
    const points=[];
    for(let i=0;i<=200;i++){
      const a=i/200*10*Math.PI;
      points.push(new THREE.Vector3(Math.cos(a)*.8,(i/200-.5)*3.2,Math.sin(a)*.8));
    }
    return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),320,.09,8),redMat);
  }
  function makeWrench() {
    const g=new THREE.Group();
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,3.2,16),metal));
    const head=new THREE.Mesh(new THREE.TorusGeometry(.55,.22,12,24,5),gold);
    head.position.y=1.7; head.rotation.z=-2.6; g.add(head);
    const end=new THREE.Mesh(new THREE.TorusGeometry(.4,.2,12,24),redMat);
    end.position.y=-1.7; g.add(end); g.rotation.z=.7;
    return g;
  }
  function makeTruck() {
    const g=new THREE.Group(), wheels=[];
    g.add(box(2.6,1.5,1.5,white,.5,1.1,0));
    g.add(box(2.62,.18,1.52,redMat,.5,.7,0));
    g.add(box(1,1.1,1.4,redMat,-1.3,.9,0));
    g.add(box(.05,.5,1.1,glass,-1.82,1.1,0));
    [[-1.2,.7],[-1.2,-.7],[.2,.7],[.2,-.7],[1.2,.7],[1.2,-.7]].forEach(p=>{
      const w=wheel(.36,.28); w.position.set(p[0],.36,p[1]); g.add(w); wheels.push(w);
    });
    g.userData.wheels=wheels; return g;
  }
  function makeRoad() {
    const g=new THREE.Group();
    const plane=new THREE.Mesh(new THREE.PlaneGeometry(40,5),mat(0x0b1220,.2,.8));
    plane.rotation.x=-Math.PI/2; g.add(plane);
    g.userData.dashes=[];
    for(let i=0;i<16;i++){
      const dash=box(1,.02,.12,gold,0,.01,1.6); g.add(dash); g.userData.dashes.push(dash);
    }
    return g;
  }

  objects.car=makeCar(); objects.disc=makeDisc(); objects.gear=makeGear();
  objects.spring=makeSpring(); objects.wrench=makeWrench();
  objects.truck=makeTruck(); objects.road=makeRoad();
  Object.values(objects).forEach(o=>{ scene.add(o); o.scale.setScalar(.001); });

  const count=180, positions=new Float32Array(count*3);
  for(let i=0;i<count;i++){
    positions[i*3]=(Math.random()-.5)*18;
    positions[i*3+1]=(Math.random()-.5)*10;
    positions[i*3+2]=(Math.random()-.5)*8;
  }
  const particleGeo=new THREE.BufferGeometry();
  particleGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));
  const particles=new THREE.Points(particleGeo,new THREE.PointsMaterial({
    color:0xff3b3b,size:.045,transparent:true,opacity:.7
  }));
  scene.add(particles);

  function resize(){
    const w=canvas.clientWidth || canvas.parentElement.clientWidth;
    const h=canvas.clientHeight || canvas.parentElement.clientHeight;
    if(!w || !h) return;
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.position.z=w/h<1?12:9;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize',resize,{passive:true});
  resize();

  const smooth=(o,x,y,z,s,f=.07)=>{
    o.position.x+=(x-o.position.x)*f;
    o.position.y+=(y-o.position.y)*f;
    o.position.z+=(z-o.position.z)*f;
    o.scale.setScalar(Math.max(.001,o.scale.x+(s-o.scale.x)*f));
    o.visible=o.scale.x>.01;
  };
  const start=performance.now(), duration=23;
  let mouseX=0;
  window.addEventListener('pointermove',e=>{mouseX=e.clientX/window.innerWidth-.5;},{passive:true});

  function animate(now){
    frameId=requestAnimationFrame(animate);
    const t=reduced?0:(now-start)/1000, phase=t%duration;
    const sceneIndex=phase<5?0:phase<9?1:phase<13?2:phase<18?3:4;
    const mobile=window.innerWidth<700, scale=mobile?.62:1;
    const orbit=sceneIndex===0||sceneIndex===4, radius=mobile?2.3:3.5;

    smooth(objects.car,-1.7,-.8,0,orbit?(mobile?.62:.82):0);
    objects.car.rotation.y=reduced?.25:t*.5;

    const parts=[['disc',0],['gear',2.1],['spring',4.2]];
    parts.forEach(([name,offset],i)=>{
      const o=objects[name], angle=t*.6+offset;
      if(orbit) smooth(o,-1.7+Math.cos(angle)*radius,.9+Math.sin(t+i)*.3,Math.sin(angle)*radius*.65,.38*scale);
      else if(sceneIndex===1) smooth(o,-1.7+(i-1)*3.1*scale,.2,0,.72*scale);
      else if(sceneIndex===2&&name==='gear') smooth(o,-2.1*scale,.2,0,.9*scale);
      else smooth(o,0,0,0,0);
      o.rotation.y=reduced?0:Math.sin(t*.7+i)*.4+mouseX*.35;
      o.rotation.x=-.4;
      o.rotation.z=reduced?0:(name==='disc'?1.2:-1)*t;
      if(name==='spring'&&!reduced)o.rotation.y=t*1.2;
    });

    smooth(objects.wrench,-.1,.2,0,sceneIndex===2?.9*scale:0);
    objects.wrench.rotation.y=reduced?0:Math.sin(t)*.5;
    smooth(objects.road,0,-1.3,0,sceneIndex===3?1:0,.1);
    if(sceneIndex===3){
      const u=(phase-13)/5;
      objects.truck.position.set(6.5-u*13,-1.3,0);
      objects.truck.scale.setScalar(mobile?.65:1);
    } else {
      objects.truck.scale.setScalar(.001);
    }
    objects.truck.visible=objects.truck.scale.x>.01;
    objects.truck.userData.wheels.forEach(w=>{if(!reduced)w.rotation.z+=.12;});
    objects.road.userData.dashes.forEach((d,j)=>{
      d.position.x=((j*2.5-t*5)%40+40)%40-20;
    });
    if(!reduced){
      particles.rotation.y=t*.05;
      red.intensity=2.4+Math.sin(t*3)*.5;
      camera.position.x+=(mouseX*.7-camera.position.x)*.025;
    }
    camera.lookAt(-1.2,0,0);
    renderer.render(scene,camera);
  }
  frameId=requestAnimationFrame(animate);
  // Keep the existing homepage text entrance and scroll-reveal effects.
  function animateHeroText(){
    if(reduced) return;
    document.querySelectorAll('.hero3d-animate').forEach((el,i)=>{
      el.style.opacity='0';
      el.style.transform='translateY(24px)';
      el.style.transition=`opacity .7s ease ${.25+i*.12}s, transform .7s ease ${.25+i*.12}s`;
      setTimeout(()=>{el.style.opacity='1';el.style.transform='translateY(0)';},80);
    });
  }
  function initScrollReveal(){
    if(reduced || !('IntersectionObserver' in window)) return;
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('revealed');observer.unobserve(entry.target);}
    }),{threshold:.1});
    document.querySelectorAll('.reveal-on-scroll').forEach(el=>{
      el.style.opacity='0';el.style.transform='translateY(24px)';observer.observe(el);
    });
  }
  animateHeroText();
  initScrollReveal();

  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelAnimationFrame(frameId);}
    else if(!reduced) frameId=requestAnimationFrame(animate);
  });
})();
