import { ref, reactive, computed } from 'vue'
import { COMPONENT, type COMPONENT_TYPES } from '@/constants/common'

export interface GridState {
  gridWidth: number
  gridHeight: number
  cellSizePx: number
}

export interface ViewportState {
  x: number
  y: number
  zoom: number
}

export function useGridRenderer(initialWidth: number, initialHeight: number, cellSizePx = 24) {
  const gridState = reactive<GridState>({
    gridWidth: initialWidth,
    gridHeight: initialHeight,
    cellSizePx,
  })

  const viewport = reactive<ViewportState>({
    x: 0,
    y: 0,
    zoom: 1,
  })

  const selectedTool = ref<COMPONENT_TYPES | null>('SELECT')

  const grid = reactive<Map<string, COMPONENT_TYPES>>(new Map())

  const getKey = (x: number, y: number): string => `${x},${y}`

  const parseKey = (key: string): { x: number; y: number } => {
    const parts = key.split(',').map(Number)
    return { x: parts[0] || 0, y: parts[1] || 0 }
  }

  const placeComponent = (
    gridX: number,
    gridY: number,
    componentType: COMPONENT_TYPES,
    force = false,
  ) => {
    console.log('placing:', gridX, gridY, componentType)
    if (gridX < 0 || gridX >= gridState.gridWidth || gridY < 0 || gridY >= gridState.gridHeight) {
      return false
    }

    const key = getKey(gridX, gridY)

    // check if it the cell has invalid put already
    if (grid.get(key) === 'INVALID') {
      if (componentType !== 'INVALID') {
        return false
      }
    }
    // if comp is same as existing, allow if force
    if (!force && grid.get(key) === componentType) {
      return false
    }

    grid.set(key, componentType)
    return true
  }

  const removeComponent = (gridX: number, gridY: number) => {
    const key = getKey(gridX, gridY)
    const deleted = grid.delete(key)
    if (deleted) {
      console.log('removeComponent:', key)
    }
    return deleted
  }

  const handleGridInteraction = (gridX: number, gridY: number, force = false) => {
    if (selectedTool.value === COMPONENT.REMOVE?.label) {
      console.log('should remove?')
      console.log(selectedTool.value, '===', COMPONENT.REMOVE?.label)
      return removeComponent(gridX, gridY)
    }
    if (
      selectedTool.value &&
      selectedTool.value !== COMPONENT.SELECT?.label &&
      selectedTool.value !== COMPONENT.REMOVE?.label
    ) {
      return placeComponent(gridX, gridY, selectedTool.value, force)
    }
  }

  const getComponent = (gridX: number, gridY: number): COMPONENT_TYPES | null => {
    const key = getKey(gridX, gridY)
    return grid.get(key) || null
  }

  const clearGrid = () => {
    grid.clear()
  }

  const screenToGrid = (
    screenX: number, // screen px coord
    screenY: number, // screen px coord
  ): { gridX: number; gridY: number } | null => {
    const worldX = screenX + viewport.x
    const worldY = screenY + viewport.y

    // real xy grid coord
    const gridX = Math.floor(worldX / (gridState.cellSizePx * viewport.zoom))
    const gridY = Math.floor(worldY / (gridState.cellSizePx * viewport.zoom))

    // check around
    if (gridX < 0 || gridX >= gridState.gridWidth || gridY < 0 || gridY >= gridState.gridHeight) {
      return null
    }

    return { gridX, gridY }
  }

  // get cells in seen viewport
  const getVisibleBounds = (
    canvasWidth: number,
    canvasHeight: number,
  ): { startX: number; startY: number; endX: number; endY: number } => {
    const cellSize = gridState.cellSizePx * viewport.zoom

    const startX = Math.max(0, Math.floor(viewport.x / cellSize))
    const startY = Math.max(0, Math.floor(viewport.y / cellSize))
    const endX = Math.min(gridState.gridWidth, Math.ceil((viewport.x + canvasWidth) / cellSize))
    const endY = Math.min(gridState.gridHeight, Math.ceil((viewport.y + canvasHeight) / cellSize))

    return { startX, startY, endX, endY }
  }

  const handlePan = (deltaX: number, deltaY: number) => {
    viewport.x += deltaX
    viewport.y += deltaY

    const boundaries = 10
    const boundariesPx = boundaries * gridState.cellSizePx * viewport.zoom

    const minX = -boundariesPx
    const minY = -boundariesPx

    const maxX =
      gridState.gridWidth * gridState.cellSizePx * viewport.zoom - window.innerWidth + boundariesPx
    const maxY =
      gridState.gridHeight * gridState.cellSizePx * viewport.zoom -
      window.innerHeight +
      boundariesPx

    viewport.x = Math.max(minX, Math.min(maxX, viewport.x))
    viewport.y = Math.max(minY, Math.min(maxY, viewport.y))
  }

  const handleZoom = (delta: number, centerX: number, centerY: number) => {
    const oldZoom = viewport.zoom
    const zoomFactor = delta > 0 ? 1.1 : 0.9

    viewport.zoom = Math.max(0.1, Math.min(5, viewport.zoom * zoomFactor))

    // adjust vp centered
    const scale = viewport.zoom / oldZoom
    viewport.x = centerX - (centerX - viewport.x) * scale
    viewport.y = centerY - (centerY - viewport.y) * scale
  }

  const handleClick = (canvasX: number, canvasY: number) => {
    const coords = screenToGrid(canvasX, canvasY)
    if (!coords) return

    const { gridX, gridY } = coords

    if (selectedTool.value === COMPONENT.SELECT?.label) {
      removeComponent(gridX, gridY)
    } else if (selectedTool.value) {
      console.log('click:', gridX, gridY, selectedTool.value)
      placeComponent(gridX, gridY, selectedTool.value)
    }
  }

  const handleResetView = () => {
    viewport.x = 0
    viewport.y = 0
    viewport.zoom = 1
  }

  const setGridSize = (width: number, height: number) => {
    gridState.gridWidth = width
    gridState.gridHeight = height
  }

  const manualZoom = ({ zoomIn, zoomOut }: { zoomIn: boolean; zoomOut: boolean }) => {
    if (zoomIn) {
      viewport.zoom = Math.min(viewport.zoom * 1.2, 5)
    }
    if (zoomOut) {
      viewport.zoom = Math.max(viewport.zoom * 0.8, 0.1)
    }
  }

  const stats = computed(() => ({
    totalCells: gridState.gridWidth * gridState.gridHeight,
    occupiedCells: grid.size,
    xPos: viewport.x.toFixed(2),
    yPos: viewport.y.toFixed(2),
    zoomLevel: viewport.zoom.toFixed(2),
    memoryUsage: `~${Math.round((grid.size * 32) / 1024)}KB`, // Rough estimate
  }))

  return {
    // State
    gridState,
    viewport,
    selectedTool,
    grid,

    // Methods
    placeComponent,
    removeComponent,
    getComponent,
    clearGrid,
    screenToGrid,
    getVisibleBounds,
    handlePan,
    handleZoom,
    handleClick,
    handleResetView,
    setGridSize,
    manualZoom,
    handleGridInteraction,

    // Utilities
    getKey,
    parseKey,

    // Stats
    stats,
  }
}
