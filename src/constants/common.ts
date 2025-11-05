export const CELL_SIZE = 0.6
export type ComponentType =
  | 'SELECT'
  | 'LIGHT'
  | 'AIR_SUPPLY'
  | 'AIR_RETURN'
  | 'SMOKE'
  | 'INVALID'
  | 'REMOVE'
export const COMPONENT: Record<
  string,
  { label: string; display: string; bgColor: string; twClass: string }
> = {
  SELECT: {
    label: 'SELECT',
    display: '',
    bgColor: '#92d280ff',
    twClass: 'bg-green-500',
  },
  LIGHT: {
    label: 'LIGHT',
    display: 'L',
    bgColor: '#FCD34D',
    twClass: 'bg-yellow-500',
  },
  AIR_SUPPLY: {
    label: 'AIR_SUPPLY',
    display: 'A',
    bgColor: '#60A5FA',
    twClass: 'bg-blue-500',
  },
  AIR_RETURN: {
    label: 'AIR_RETURN',
    display: 'R',
    bgColor: '#FB923C',
    twClass: 'bg-orange-500',
  },
  SMOKE: {
    label: 'SMOKE',
    display: 'S',
    bgColor: '#F87171',
    twClass: 'bg-red-500',
  },
  INVALID: {
    label: 'INVALID',
    display: 'X',
    bgColor: '#9CA3AF',
    twClass: 'bg-gray-400',
  },
  REMOVE: {
    label: 'REMOVE',
    display: '',
    bgColor: '#9CA3AF',
    twClass: 'bg-gray-400',
  },
}
export type COMPONENT_TYPES = keyof typeof COMPONENT

// Params etc
export type RenderHoveredParams = {
  ctx: CanvasRenderingContext2D
  cellSize: number
  hoveredCell: { value: { x: number; y: number } | null }
}
export type HandleFillBaseParams = {
  ctx: CanvasRenderingContext2D
  screenX: number
  screenY: number
  cellSize: number
}

export type HandleFillForDisplayParams = HandleFillBaseParams & {
  componentType: COMPONENT_TYPES
}
