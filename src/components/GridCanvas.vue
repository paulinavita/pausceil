<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, computed } from 'vue'
import { useGridRenderer } from '@/composables/useGridRenderer'
import {
  type COMPONENT_TYPES,
  type HandleFillForDisplayParams,
  type RenderHoveredParams,
  COMPONENT,
} from '@/constants/common'

const props = defineProps<{
  rows: number
  cols: number
  selectedTool?: COMPONENT_TYPES | null
  cellSize: number
}>()
// tbu wo expose
defineExpose({
  handleResetView: () => {
    handleResetView()
    markDirty()
  },
  handleClear: () => {
    clearGrid()
    markDirty()
  },
  handleManualZoom: ({
    zoomIn = false,
    zoomOut = false,
  }: {
    zoomIn?: boolean
    zoomOut?: boolean
  }) => {
    manualZoom({ zoomIn, zoomOut })
    markDirty()
  },
})
const emit = defineEmits<{
  (e: 'zoom-change', scale: number): void
  (e: 'pos-change', pos: { x: number; y: number }): void
  (e: 'tool-change', tool: COMPONENT_TYPES | null): void
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)
const containerRef = ref<HTMLDivElement | null>(null)

const {
  gridState,
  viewport,
  selectedTool,
  grid,
  handlePan,
  handleZoom,
  setGridSize,
  clearGrid,
  screenToGrid,
  handleResetView,
  manualZoom,
  getVisibleBounds,
  handleGridInteraction,
} = useGridRenderer(props.rows, props.cols, props.cellSize)

const canvasWidth = ref(1200)
const canvasHeight = ref(800)

const isDirty = ref(true)
const hoveredCell = ref<{ x: number; y: number } | null>(null)

const markDirty = () => {
  isDirty.value = true
}
// ESC key handler to reset tool to SELECT
const handleEscListener = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    selectedTool.value = COMPONENT.SELECT?.label || 'SELECT'
    emit('tool-change', null)
    console.log('ESC pressed, tool reset to SELECT')
  }
}

watch(
  () => [props.rows, props.cols],
  ([newRows, newCols]) => {
    setGridSize(newCols as number, newRows as number)
    markDirty()
  },
)

watch(
  () => props.selectedTool,
  (newTool) => {
    selectedTool.value = newTool || COMPONENT.SELECT?.label || 'SELECT'
  },
  { immediate: true },
)

watch(
  () => viewport.zoom,
  (newZoom) => {
    emit('zoom-change', newZoom)
  },
)

watch(
  () => [viewport.x, viewport.y],
  ([x, y]) => {
    emit('pos-change', { x: x as number, y: y as number })
  },
)

// lifecycle
onMounted(() => {
  if (containerRef.value && canvasRef.value) {
    canvasWidth.value = containerRef.value.clientWidth
    canvasHeight.value = containerRef.value.clientHeight

    canvasRef.value.width = canvasWidth.value
    canvasRef.value.height = canvasHeight.value

    const resizeObserver = new ResizeObserver((entries) => {
      // console.log('ro entries', entries)
      if (entries[0] && canvasRef.value) {
        canvasWidth.value = entries[0].contentRect.width
        canvasHeight.value = entries[0].contentRect.height

        canvasRef.value.width = canvasWidth.value
        canvasRef.value.height = canvasHeight.value

        markDirty()
      }
    })
    resizeObserver.observe(containerRef.value)
  }

  // register ESC key listener
  globalThis.addEventListener('keydown', handleEscListener)
  render()
})

onUnmounted(() => {
  globalThis.removeEventListener('keydown', handleEscListener)
})

// reusable coords related fn
// canvas coords from mouse event, returns {x,y} in canvas space
const getCanvasCoords = (event: MouseEvent, canvas: HTMLCanvasElement | null) => {
  if (!canvas) return { x: 0, y: 0 }
  const rect = canvas.getBoundingClientRect()
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
  }
}

//  convert grid cell coordinates to canvas loc coords
const getGridCellCoords = (gridX: number, gridY: number, cellSize: number) => {
  const screenX = gridX * cellSize - viewport.x
  const screenY = gridY * cellSize - viewport.y
  return { screenX, screenY }
}

const fillInDisplay = ({
  ctx,
  componentType,
  screenX,
  screenY,
  cellSize,
}: HandleFillForDisplayParams) => {
  //color
  ctx.fillStyle = COMPONENT[componentType]?.bgColor || '#FFFFFF'
  ctx.globalAlpha = 0.3
  ctx.fillRect(screenX, screenY, cellSize, cellSize)

  // letter
  ctx.fillStyle = COMPONENT[componentType]?.bgColor || '#FFFFFF'
  ctx.globalAlpha = 1
  const letter = COMPONENT[componentType]?.display || '?'
  ctx.fillText(letter, screenX + cellSize / 2, screenY + cellSize / 2)
}

const renderHovered = ({ ctx, cellSize, hoveredCell }: RenderHoveredParams) => {
  // console.log('hoveredCell', hoveredCell.value)
  if (!hoveredCell.value) return
  const hoverX = hoveredCell.value.x
  const hoverY = hoveredCell.value.y
  const { screenX, screenY } = getGridCellCoords(hoverX, hoverY, cellSize)

  // hue for alll
  ctx.globalAlpha = 0.6

  //normal hover
  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'
  ctx.fillRect(screenX, screenY, cellSize, cellSize)
}

const renderGrid = () => {
  if (!canvasRef.value) return

  const ctx = canvasRef.value.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, canvasWidth.value, canvasHeight.value)

  const cellSize = gridState.cellSizePx * viewport.zoom
  const { startX, startY, endX, endY } = getVisibleBounds(canvasWidth.value, canvasHeight.value)

  ctx.strokeStyle = '#404040'
  ctx.lineWidth = 1

  ctx.beginPath()

  // vertical
  for (let x = startX; x <= endX; x++) {
    const { screenX } = getGridCellCoords(x, 0, cellSize)
    ctx.moveTo(screenX, 0)
    ctx.lineTo(screenX, canvasHeight.value)
  }

  // horizontal
  for (let y = startY; y <= endY; y++) {
    const { screenY } = getGridCellCoords(0, y, cellSize)
    ctx.moveTo(0, screenY)
    ctx.lineTo(canvasWidth.value, screenY)
  }

  ctx.stroke()

  // draw components in visible cells
  ctx.font = `bold ${Math.max(12, cellSize * 0.5)}px sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  for (let y = startY; y < endY; y++) {
    for (let x = startX; x < endX; x++) {
      const key = `${x},${y}`
      const componentType = grid.get(key)

      if (componentType) {
        const { screenX, screenY } = getGridCellCoords(x, y, cellSize)
        fillInDisplay({ ctx, componentType, screenX, screenY, cellSize })
      }
    }
  }
  if (hoveredCell.value) {
    renderHovered({ ctx, cellSize, hoveredCell })
  }

  isDirty.value = false
}

const render = () => {
  if (isDirty.value) {
    renderGrid()
  }
  requestAnimationFrame(render)
}
const onCanvasClick = (event: MouseEvent) => {
  if (!canvasRef.value) return

  const { x: canvasX, y: canvasY } = getCanvasCoords(event, canvasRef.value)
  const gridCoords = screenToGrid(canvasX, canvasY)

  if (!gridCoords) return

  const { gridX, gridY } = gridCoords
  const changed = handleGridInteraction(gridX, gridY, true)
  if (changed) {
    markDirty()
  }
}

const onMouseMove = (e: MouseEvent) => {
  const rect = canvasRef.value?.getBoundingClientRect()
  if (!rect) return

  const { x: mouseX, y: mouseY } = getCanvasCoords(e, canvasRef.value)
  const gridCoords = screenToGrid(mouseX, mouseY)
  if (gridCoords) {
    const { gridX, gridY } = gridCoords
    hoveredCell.value = { x: gridX, y: gridY }

    // drag-to-fill: if mouse is clicked
    if (e.buttons === 1) {
      // dont force
      const changed = handleGridInteraction(gridX, gridY, false)
      if (changed) {
        markDirty()
      }
    } else {
      markDirty()
    }
  } else {
    hoveredCell.value = null
    markDirty()
  }
}

const wheelHandler = ({
  movement: [deltaX, deltaY],
  wheeling,
  event,
}: {
  movement: [number, number]
  wheeling: boolean
  event?: WheelEvent
}) => {
  if (!wheeling || !canvasRef.value || !event) return

  if (event.ctrlKey || event.metaKey) {
    const zoomDelta = deltaY > 0 ? -1 : 1
    // const rect = canvasRef.value.getBoundingClientRect()
    const { x: mouseX, y: mouseY } = getCanvasCoords(event, canvasRef.value)
    handleZoom(zoomDelta, mouseX, mouseY)
  } else {
    handlePan(deltaX, deltaY)
  }
  markDirty()
}

const pinchHandler = ({
  offset: [distance],
  first,
  memo,
}: {
  offset: [number, number]
  first: boolean
  memo?: [number, number]
}) => {
  if (first) return [viewport.zoom, 0]

  const [initialZoom] = memo || [1, 0]
  const scale = distance
  const newZoom = Math.max(0.4, Math.min(8, initialZoom * (1 + scale)))

  const centerX = canvasWidth.value / 2
  const centerY = canvasHeight.value / 2

  const oldZoom = viewport.zoom
  viewport.zoom = newZoom

  const zoomScale = viewport.zoom / oldZoom
  viewport.x = centerX - (centerX - viewport.x) * zoomScale
  viewport.y = centerY - (centerY - viewport.y) * zoomScale

  markDirty()
  return memo
}
const hasSelectedComponent = computed(() => {
  return selectedTool.value && selectedTool.value !== COMPONENT.SELECT?.label
})
const dragHandler = ({
  delta: [deltaX, deltaY],
  dragging,
}: {
  delta: [number, number]
  dragging: boolean
}) => {
  if (!canvasRef.value) return

  // if we have component, fill first and dont pan?
  if (dragging) {
    if (hasSelectedComponent.value) {
      // prioritise drag to fill onMoueMove
      canvasRef.value.classList.add('cursor-copy')
      canvasRef.value.classList.remove('cursor-crosshair', 'cursor-grabbing')
    } else {
      // Default: Pan the viewport
      canvasRef.value.classList.add('cursor-grabbing')
      canvasRef.value.classList.remove('cursor-crosshair')
      handlePan(-deltaX, -deltaY)
      markDirty()
    }
  } else {
    // Reset cursor
    canvasRef.value.classList.remove('cursor-grabbing', 'cursor-copy')
    canvasRef.value.classList.add('cursor-crosshair')
  }
}
</script>

<template>
  <div ref="containerRef" class="relative w-full h-full overflow-hidden bg-neutral-900">
    <canvas
      ref="canvasRef"
      @click="onCanvasClick"
      @mousemove="onMouseMove"
      class="cursor-crosshair"
      v-drag="dragHandler"
      v-wheel="wheelHandler"
      v-pinch="pinchHandler"
      :width="canvasWidth"
      :height="canvasHeight"
    />

    <!-- Debug info overlay -->
    <div class="absolute top-2 right-2 text-white text-xs bg-black/50 p-2 rounded">
      <div>Grid: {{ gridState.gridWidth }} x {{ gridState.gridHeight }}</div>
      <div>Occupied: {{ grid.size }} cells</div>
      <div>Zoom: {{ viewport.zoom.toFixed(2) }}x</div>
      <div>Pos: ({{ viewport.x.toFixed(2) }}, {{ viewport.y.toFixed(2) }})</div>
    </div>
  </div>
</template>
