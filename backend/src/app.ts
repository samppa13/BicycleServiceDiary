import 'dotenv/config'
import express, { Express } from 'express'
import connectDB from './config/db'
import authRoutes from './routes/auth'
import cors, { CorsOptions } from 'cors'
import cookieParser from 'cookie-parser'
import bicycleRoutes from './routes/bicycle'
import imageRoutes from './routes/image'
import maintenanceRoutes from './routes/maintenance'
import path from 'path'
import fs from 'fs'

connectDB()

const app: Express = express()
const port: number = Number(process.env.PORT) || 1234

const corsOptions: CorsOptions = {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    optionsSuccessStatus: 200,
    credentials: true
}

app.use(cookieParser())
app.use(cors(corsOptions))
app.use(express.json())
app.use('/api/auth', authRoutes)
app.use('/api/bicycles', bicycleRoutes)
app.use('/api/images', imageRoutes)
app.use('/api/maintenances', maintenanceRoutes)

// In production, serve the built frontend from the same origin
const frontendDist = path.resolve(__dirname, '..', '..', 'frontend', 'dist')
if (fs.existsSync(frontendDist)) {
    app.use(express.static(frontendDist))
    // Send index.html for client-side routes (everything except the API)
    app.use((request, response, next) => {
        if (request.method !== 'GET' || request.path.startsWith('/api')) {
            next()
            return
        }
        response.sendFile(path.join(frontendDist, 'index.html'))
    })
}

// Start the server
app.listen(port, () => {
    console.log(`Server running on port ${port}`)
})
