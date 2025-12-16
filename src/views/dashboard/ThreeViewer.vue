<template>
  <div class="model-container">
    <div ref="containerRef" class="three-container"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'
import { TDSLoader } from 'three/examples/jsm/loaders/TDSLoader'

// 容器引用
const containerRef = ref(null)

// Three.js 相关变量
let scene, camera, renderer, model

onMounted(() => {
  init()
  loadModel()
  animate()
})

onUnmounted(() => {
  if (renderer) {
    renderer.dispose()
  }
})

function init() {
  // 创建场景
  scene = new THREE.Scene()
  scene.background = new THREE.Color(0xdddddd)
  
  // 创建相机
  camera = new THREE.PerspectiveCamera(
    75,
    containerRef.value.clientWidth / containerRef.value.clientHeight,
    0.1,
    1000
  )
  camera.position.set(0, 0, 5)
  
  // 创建渲染器
  renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(
    containerRef.value.clientWidth,
    containerRef.value.clientHeight
  )
  renderer.setPixelRatio(window.devicePixelRatio)
  containerRef.value.appendChild(renderer.domElement)
  
  // 添加光源
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
  scene.add(ambientLight)
  
  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
  directionalLight.position.set(1, 1, 1)
  scene.add(directionalLight)
}

function loadModel() {
  // 创建 3DS 加载器
  const loader = new TDSLoader()
  
  // 加载模型文件（需要提供正确的路径）
  loader.load('/models/IRAmk4.3ds', (object) => {
    // 成功加载后的处理
    model = object
    scene.add(model)
    
    // 调整模型位置和大小
    model.scale.set(0.1, 0.1, 0.1)
    model.position.set(0, 0, 0)
    
    // 居中相机视角
    centerCameraOnModel(object)
  }, undefined, (error) => {
    // 加载失败的处理
    console.error('Error loading 3DS model:', error)
  })
}

function centerCameraOnModel(object) {
  // 计算模型包围盒
  const box = new THREE.Box3().setFromObject(object)
  const center = box.getCenter(new THREE.Vector3())
  const size = box.getSize(new THREE.Vector3())
  
  // 调整相机位置以适应模型
  const maxDim = Math.max(size.x, size.y, size.z)
  const fov = camera.fov * (Math.PI / 180)
  let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2))
  cameraZ *= 1.5 // 添加一些边距
  
  camera.position.z = cameraZ
  camera.lookAt(center)
}

function animate() {
  requestAnimationFrame(animate)
  
  // 可选：添加旋转动画
  if (model) {
    model.rotation.y += 0.01
  }
  
  renderer.render(scene, camera)
}

// 处理窗口大小变化
window.addEventListener('resize', () => {
  if (camera && renderer && containerRef.value) {
    camera.aspect = containerRef.value.clientWidth / containerRef.value.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(
      containerRef.value.clientWidth,
      containerRef.value.clientHeight
    )
  }
})
</script>

<style scoped>
.model-container {
  width: 100%;
  height: 100vh;
}

.three-container {
  width: 100%;
  height: 100%;
}
</style>