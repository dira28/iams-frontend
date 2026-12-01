let counter = 0

// Unique ids for SVG defs, so several certificates can live on one page
export const uniqueId = (prefix = 'id'): string => `${prefix}-${++counter}`
