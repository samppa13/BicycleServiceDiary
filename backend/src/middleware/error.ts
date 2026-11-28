import { ErrorRequestHandler, NextFunction, Request, Response } from 'express'
import multer from 'multer'

// Handle errors caused by Multer and invalid image formats
const uploadErrorHandler: ErrorRequestHandler = (error: Error, _request: Request, response: Response, next: NextFunction) => {
    if (error instanceof multer.MulterError || error.message === 'Invalid image format') {
        return response.status(400).json({ error: error.message })
    }

    next(error)
}

export default uploadErrorHandler
