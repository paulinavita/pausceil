<script setup lang="ts">
import { ref, watch } from 'vue'
import { COMPONENT } from '@/constants/common'

const props = defineProps<{
  cellSize: number
  width: number
  height: number
  selectedTool: string | null
}>()
const emit = defineEmits(['setGrid', 'selectTool', 'resetView', 'clearGrid', 'manualZoom'])
const localWidth = ref(props.width)
const localHeight = ref(props.height)
watch(
  () => props.width,
  (val) => {
    localWidth.value = val
  },
)
watch(
  () => props.height,
  (val) => {
    localHeight.value = val
  },
)

const handleGrid = () => {
  emit('setGrid', { width: localWidth.value, height: localHeight.value })
}
const isToolSelected = (tool: string) => {
  return tool === props.selectedTool
}
const handleSelectTool = (tool: string) => {
  if (tool === props.selectedTool) {
    return
  }
  emit('selectTool', tool)
}
// tbu: bad arch
const handleResetView = () => {
  emit('resetView')
}
const handleClear = () => {
  emit('clearGrid')
}
const handleZoom = ({ zoomIn, zoomOut }: { zoomIn?: boolean; zoomOut?: boolean }) => {
  emit('manualZoom', { zoomIn, zoomOut })
}
</script>

<template>
  <div
    class="sticky top-0 mt-2 px-2 py-3 bg-zinc-700 border-neutral-400 rounded-sm w-full shadow-lg h-auto grid grid-cols-1 md:grid-cols-6 gap-2 z-[9999]"
  >
    <div class="grid col-span-1 flex flex-col">
      <h1 class="text-lg md:text-xl font-semibold">Ceiling Editor</h1>
      <p class="text-xs md:text-sm text-neutral-400">
        Cell size: {{ cellSize }}m x {{ cellSize }}m
      </p>
      <div class="space-y-1 flex flex-col">
        <label for="grid-width" class="block text-xs md:text-sm text-neutral-300"
          >Grid Width (cells)</label
        >
        <input
          id="grid-width"
          type="number"
          min="1"
          max="1000"
          v-model="localWidth"
          class="rounded bg-neutral-900 border border-neutral-800 p-2 text-sm"
        />
        <label for="grid-height" class="block text-xs md:text-sm text-neutral-300"
          >Grid Height (cells)</label
        >
        <input
          id="grid-height"
          type="number"
          min="1"
          max="1000"
          v-model="localHeight"
          class="rounded bg-neutral-900 border border-neutral-800 p-2 text-sm"
        />
      </div>
    </div>
    <div class="grid col-span-1 md:col-span-3 flex flex-col justify-between content-around">
      <div class="flex flex-wrap gap-2 mt-2">
        <button
          @click="handleSelectTool('SELECT')"
          :class="[
            'w-14 h-14 md:w-16 md:h-16 rounded hover:opacity-80 flex items-center justify-center text-xs md:text-sm',
            COMPONENT?.SELECT?.twClass || '',
            isToolSelected('SELECT') ? `opacity-50 cursor-not-allowed ` : '',
          ]"
        >
          Select
        </button>
        <button
          @click="handleSelectTool('REMOVE')"
          :class="[
            'w-14 h-14 md:w-16 md:h-16 rounded hover:opacity-80 flex items-center justify-center text-xs md:text-sm',
            COMPONENT?.REMOVE?.twClass || '',
            isToolSelected('REMOVE') ? `opacity-50 cursor-not-allowed ` : '',
          ]"
        >
          Remove
        </button>
        <button
          ref="lightButtonRef"
          @click="handleSelectTool('LIGHT')"
          class="w-14 h-14 md:w-16 md:h-16 rounded hover:opacity-80 flex items-center justify-center cursor-grab active:cursor-grabbing text-xs md:text-sm"
          :class="[COMPONENT?.LIGHT?.twClass || '', isToolSelected('LIGHT') ? 'opacity-50' : '']"
        >
          Light
        </button>
        <button
          @click="handleSelectTool('AIR_SUPPLY')"
          class="w-14 h-14 md:w-16 md:h-16 rounded hover:opacity-80 flex items-center justify-center cursor-grab active:cursor-grabbing text-xs md:text-sm"
          :class="[
            COMPONENT?.AIR_SUPPLY?.twClass || '',
            isToolSelected('AIR_SUPPLY') ? 'opacity-50' : '',
          ]"
        >
          Air Supply
        </button>
        <button
          @click="handleSelectTool('AIR_RETURN')"
          class="w-14 h-14 md:w-16 md:h-16 rounded hover:opacity-80 flex items-center justify-center cursor-grab active:cursor-grabbing text-xs md:text-sm"
          :class="[
            COMPONENT?.AIR_RETURN?.twClass || '',
            isToolSelected('AIR_RETURN') ? 'opacity-50' : '',
          ]"
        >
          Air Return
        </button>
        <button
          @click="handleSelectTool('SMOKE')"
          class="w-14 h-14 md:w-16 md:h-16 rounded hover:opacity-80 flex items-center justify-center cursor-grab active:cursor-grabbing text-xs md:text-sm"
          :class="[COMPONENT?.SMOKE?.twClass || '', isToolSelected('SMOKE') ? 'opacity-50' : '']"
        >
          Smoke Detector
        </button>
        <button
          @click="handleSelectTool('INVALID')"
          class="w-14 h-14 md:w-16 md:h-16 rounded hover:opacity-80 flex items-center justify-center cursor-grab active:cursor-grabbing text-xs md:text-sm"
          :class="[
            COMPONENT?.INVALID?.twClass || '',
            isToolSelected('INVALID') ? 'opacity-50' : '',
          ]"
        >
          Invalid Section
        </button>
      </div>

      <!-- VIEW CTRL -->
      <div class="flex flex-wrap pt-2 gap-2 justify-between">
        <button
          @click="handleGrid"
          class="w-14 h-14 md:w-16 md:h-16 rounded bg-zinc-500 hover:opacity-80 flex items-center justify-center text-xs md:text-sm"
        >
          Set Grid
        </button>

        <div class="flex flex-wrap gap-2">
          <button
            @click="handleZoom({ zoomIn: true })"
            class="w-14 h-14 md:w-16 md:h-16 rounded bg-zinc-500 hover:opacity-80 flex items-center justify-center text-xs md:text-sm"
          >
            Zoom In
          </button>
          <button
            @click="handleZoom({ zoomOut: true })"
            class="w-14 h-14 md:w-16 md:h-16 rounded bg-zinc-500 hover:opacity-80 flex items-center justify-center text-xs md:text-sm"
          >
            Zoom Out
          </button>
          <button
            @click="handleResetView"
            class="w-14 h-14 md:w-16 md:h-16 rounded bg-zinc-500 hover:opacity-80 flex items-center justify-center text-xs md:text-sm"
          >
            Reset View
          </button>
          <button
            @click="handleClear"
            class="w-14 h-14 md:w-16 md:h-16 rounded bg-zinc-500 hover:opacity-80 flex items-center justify-center text-xs md:text-sm"
          >
            Clear All
          </button>
        </div>
      </div>
    </div>
    <div
      class="md:grid col-span-1 md:col-span-2 flex flex-col text-left justify-start content-start text-xs"
    >
      <strong>Manual</strong>
      <ol class="list-decimal list-inside">
        <li>Zoom in and zoom out with trackpad or wheel</li>
        <li>Use Set Grid to change grid size (will clear current grid)</li>
        <li>
          Use the toolbar buttons to pick components, drag to fill cells for longer selections or
          click to fill one cell
        </li>
        <li>Drag around on Select Tool</li>
        <li>Use Clear All to clear the grid</li>
        <li>Reset view will take you to initial position</li>
        <li>Panning / Moving around the grid is maxed at ~20cells around</li>
        <li>Press ESC key after filling in to cancel</li>
      </ol>
    </div>
  </div>
</template>
