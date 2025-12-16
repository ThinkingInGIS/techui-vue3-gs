<template>
  <div class="babylon-container" ref="renderCanvas"></div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import * as BABYLON from 'babylonjs'
import 'babylonjs-loaders' // 必须导入才能加载 glb/glTF

const renderCanvas = ref(null)
let engine, scene

onMounted(() => {
  engine = new BABYLON.Engine(renderCanvas.value, true, { preserveDrawingBuffer: true, stencil: true })
  scene = createScene(engine)

  engine.runRenderLoop(() => {
    scene.render()
  })

  window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  engine.dispose()
})

function onResize() {
  engine.resize()
}

function createScene(engine) {
  const scene = new BABYLON.Scene(engine)

  // 摄像机
  const camera = new BABYLON.ArcRotateCamera('camera', Math.PI / 2, Math.PI / 4, 5, BABYLON.Vector3.Zero(), scene)
  camera.attachControl(renderCanvas.value, true)

  // 光源
  const light1 = new BABYLON.HemisphericLight('hemiLight', new BABYLON.Vector3(0, 1, 0), scene)
  light1.intensity = 0.8

  const light2 = new BABYLON.DirectionalLight('dirLight', new BABYLON.Vector3(-1, -2, -1), scene)
  light2.intensity = 0.5

  // 地面（可选）
  const ground = BABYLON.MeshBuilder.CreateGround('ground', { width: 10, height: 10 }, scene)
  const groundMat = new BABYLON.StandardMaterial('groundMat', scene)
  groundMat.diffuseColor = new BABYLON.Color3(0.2, 0.2, 0.25)
  ground.material = groundMat

  // 加载 glb 模型
  BABYLON.SceneLoader.Append(
    '/models/', // 模型所在 public 文件夹
    'robot1.glb',
    scene,
    function (scene) {
      console.log('模型加载完成！')
    },
    function (evt) {
      if (evt.lengthComputable) {
        const percent = (evt.loaded / evt.total) * 100
        console.log(`模型加载中: ${percent.toFixed(2)}%`)
      }
    },
    function (scene, message, exception) {
      console.error('加载失败：', message, exception)
    }
  )

  return scene
}
</script>

<style scoped>
.babylon-container {
  width: 100%;
  height: 100vh;
  background-color: #111;
}
</style>
