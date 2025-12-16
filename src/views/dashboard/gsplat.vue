<template>
  <div class="map-wrap">
    <div ref="container" class="full-map canvas-container"></div>
    <div class="controls">
      <button @click="rotateUp">↑ 向上旋转</button>
      <button @click="rotateDown">↓ 向下旋转</button>
      <span>当前 rotation.x：{{ jointRotation.toFixed(2) }}</span>
      <br/>
      <label>
        Rotation X:
        <input type="range" min="-180" max="180" v-model="rotationX" />
        {{ rotationX }}°
      </label>
      <label>
        Rotation Y:
        <input type="range" min="-180" max="180" v-model="rotationY" />
        {{ rotationY }}°
      </label>
      <label>
        Rotation Z:
        <input type="range" min="-180" max="180" v-model="rotationZ" />
        {{ rotationZ }}°
      </label>
      <br/>
      <label>
        Position X:
        <input type="range" min="-5" max="5" step="0.1" v-model="posX" />
        {{ posX }}
      </label>
      <label>
        Position Y:
        <input type="range" min="-5" max="10" step="0.1" v-model="posY" />
        {{ posY }}
      </label>
      <label>
        Position Z:
        <input type="range" min="-5" max="5" step="0.1" v-model="posZ" />
        {{ posZ }}
      </label>
      <br/>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { SplatMesh } from "@sparkjsdev/spark";


const container = ref(null);
const jointRotation = ref(0);
// 旋转控制变量
const rotationX = ref(0);
const rotationY = ref(0);
const rotationZ = ref(0);

// 位置参数
const posX = ref(-3.5);
const posY = ref(5);
const posZ = ref(-2.2);

let scene, camera, renderer, controls, labelRenderer;
let model, clock;
let joint; // 模型中的关节节点


// 初始化 three.js 场景
const initThree = () => {
    //创建场景
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0f0f0);

    //创建相机
    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(-1, 0.5, 2);

    //创建渲染器
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.value.appendChild(renderer.domElement);

    //轨道控制器
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.25; // 平滑的系数
    controls.screenSpacePanning = false; // 是否开启屏幕空间平移
    // controls.maxPolarAngle = Math.PI / 2; // 限制竖直方向的旋转范围
    // controls.target.set(0, 0, 0);
    // controls.minDistance = 0.3;
    // controls.maxDistance = 20;
    controls.update();

    // 添加光源
    const light = new THREE.DirectionalLight(0xffffff, 1);
    light.position.set(5, 10, 7);
    scene.add(light);
    scene.add(new THREE.AmbientLight(0xffffff, 0.4));

    clock = new THREE.Clock();

    const splatURL = "./models/new_3dgs.splat";
    const lab = new SplatMesh({ url: splatURL });
    lab.quaternion.set(1, 0, 0, 0);
    lab.position.set(0.5, 0, -0.5); 
    lab.rotation.x = -Math.PI / 2;
    scene.add(lab);
    // animate();

    // 加载机械臂模型
    const loader = new GLTFLoader();
    loader.load("./models/ur-cobot-mir-amr/source/model2.glb", (gltf) => {
        model = gltf.scene;
        model.scale.set(0.15, 0.15, 0.15);
        model.position.set(-1.2, -0.4, -2.2);
        model.rotation.set(0, Math.PI / 4, 0); // X, Y, Z（单位：弧度）
        
        scene.add(model);

        // 查找模型内的关节节点（名字要与Blender导出时一致）
        joint = model.getObjectByName("Claw-Brecket-Bolt");
        if (!joint) console.warn("未找到名为 Claw-Brecket-Bolt 的节点，请检查模型命名。");
        // animate();
    });

    
    window.addEventListener("resize", onWindowResize);

    //持续旋转
    // renderer.setAnimationLoop(function animate(time) {
    //     controls.update();

    //     renderer.render(scene, camera);
    //     //butterfly.rotation.y += 0.01;
    // });
};


onMounted(() => {
  initThree();
  animate();
  // updateFPS();
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", onWindowResize);
  //labelRenderer.domElement.remove() // 移除 DOM
  if (renderer) renderer.dispose();
});

function onWindowResize() {
  if (!container.value) return;
  camera.aspect = container.value.clientWidth / container.value.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.value.clientWidth, container.value.clientHeight);
}

// 向上旋转（正方向）
function rotateUp() {
  if (!joint) return;
  joint.rotation.x += 0.1;
  jointRotation.value = joint.rotation.x;
}

// 向下旋转（反方向）
function rotateDown() {
  if (!joint) return;
  joint.rotation.x -= 0.1;
  jointRotation.value = joint.rotation.x;
}

//循环动画
function animate() {
  requestAnimationFrame(animate);
  if (model) {
    model.rotation.x = THREE.MathUtils.degToRad(rotationX.value);
    model.rotation.y = THREE.MathUtils.degToRad(rotationY.value);
    model.rotation.z = THREE.MathUtils.degToRad(rotationZ.value);

    model.position.set(posX.value, posY.value, posZ.value);
  }
  controls.update();
  renderer.render(scene, camera);
  // labelRenderer.render(scene, camera)
}

// 更新FPS
// const updateFPS = () => {
//   const currentTime = performance.now()
//   frameCount.value++
  
//   if (currentTime >= lastTime.value + 1000) {
//     fps.value = Math.round((frameCount.value * 1000) / (currentTime - lastTime.value))
//     frameCount.value = 0
//     lastTime.value = currentTime
//   }
  
//   requestAnimationFrame(updateFPS)
// }


</script>

<style scoped lang="less">
  .screen1080A {
  z-index: 1;
  padding: 60px 30px 30px 30px;
  height: 100%; 
  //url(../common/images/bg.png) 

  .techButtonA2 {
    z-index: 10;
    .poa;
    bottom: 20px;
    left: 50%;
    .fixc("x");
  }

  .i() {
    .poa;
    bottom: 0;
    right: 10px;
    font-size: 12px;
    opacity: .1;
    .fc(@wh);
    z-index: 10;
  }

  display: grid;
  grid-template-columns: repeat(24, 1fr);
  grid-template-rows:repeat(24, 1fr);
  grid-gap: 30px;

  .area-box {
    .bdr(5px);
    pointer-events: visible;
    position: relative;
    z-index: 10;

    .board-3d-wrap {
      .poa;
      .fullbox;

    }

    //<row-start> / <column-start> / <row-end> / <column-end>;
    .blank,
    .portlet-wrapper {
      .por;

      >i {
        .i;
      }
    }

    .border-content {
      >i {
        .i;
      }
    }

    &.area-left {
      grid-area: 1 / 1 / 25 / 7;
    }

    &.area-right {
      grid-area: 1 / 19 / 25 / 25;

      .portlet-wrapper {
        &:nth-child(3) {
          grid-area: 3 / 1 /5/ 2
        }
      }
    }

    &.area-left {
      display: grid;
      grid-template-columns: repeat(1, 1fr);
      grid-template-rows: repeat(3, 1fr);
      grid-gap: 20px;
    }

    &.area-right {
      display: grid;
      grid-template-columns: repeat(1, 1fr);
      grid-template-rows: repeat(4, 1fr);
      grid-gap: 20px;
    }
  }

  .content-tabs {
    .poa;
    top: -40px;
    left: 80px;
    right: 80px;
    text-align: center;
    height: 40px;

    &:before {
      content: " ";
      .bdb(var(--button-bd_hov));
      left: 0;
      right: 0;
      bottom: 10px;
      .poa;
      z-index: 1;
    }

    .tabs-item {
      display: inline-block;
      padding: 0 10px;
      .ff("cn1");
      .fc(var(--font-normal));
      height: 30px;
      line-height: 30px;
      cursor: pointer;
      .ani;
      z-index: 2;
      .por;

      &:before {
        content: " ";
        .bgc(var(--button-bd_hov));
        .poa;
        .fullbox;
        opacity: 0;
      }

      &:hover {
        &:before {
          opacity: .3;
        }
      }

      &.active {
        .bdb(var(--font-strong));
        .fc(var(--font-strong));
      }
    }
  }
}
.map-wrap{.poa; .fullbox; 
  .full-map{.poa; .fullbox;  z-index: 5; .bgc(@tr);}
}
</style>