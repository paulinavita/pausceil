<script setup lang="ts">
import { ref } from 'vue'
import { CELL_SIZE } from './constants/common'
import Toolbar from './components/Toolbar.vue'
import GridCanvas from './components/GridCanvas.vue'

const width = ref(100)
const height = ref(100)

const selectedComponent = ref<string | null>('SELECT')
const gridCanvasRef = ref<InstanceType<typeof GridCanvas> | null>(null)

const handleSelectTool = (tool: string) => {
  console.log('App.vue handleSelectTool', tool)
  selectedComponent.value = tool
}

const cellPx = 40

const handleGrid = ({ width: newWidth, height: newHeight }: { width: number; height: number }) => {
  width.value = newWidth
  height.value = newHeight
  console.log('App handleGrid', { newWidth, newHeight })
}

const handleResetView = () => {
  gridCanvasRef.value?.handleResetView()
}
const handleClear = () => {
  gridCanvasRef.value?.handleClear()
}

const manualZoom = ({ zoomIn, zoomOut }: { zoomIn?: boolean; zoomOut?: boolean }) => {
  console.log('App.vue manualZoom', { zoomIn, zoomOut })
  gridCanvasRef.value?.handleManualZoom({ zoomIn, zoomOut })
}
const handleToolChange = (tool: string | null) => {
  selectedComponent.value = tool
}
</script>

<template>
  <div class="relative w-full text-slate-100">
    <!-- Top Bar Fixed -->
    <Toolbar
      :width="width"
      :height="height"
      :cell-size="CELL_SIZE"
      :selected-tool="selectedComponent"
      @set-grid="handleGrid"
      @select-tool="handleSelectTool"
      @reset-view="handleResetView"
      @clear-grid="handleClear"
      @manual-zoom="manualZoom"
    />
  </div>
  <section>
    <div className="flex-1 flex flex-col overflow-hidden h-[70vh]">
      <GridCanvas
        ref="gridCanvasRef"
        :rows="height"
        :cols="width"
        :cellSize="cellPx"
        :selected-tool="selectedComponent"
        @tool-change="handleToolChange"
      />
    </div>
  </section>
</template>
