// Backend address: local dev server in development, same origin in production build
export const API_BASE: string = import.meta.env.VITE_API_URL
?? (import.meta.env.PROD ? '' : 'http://localhost:1234')
