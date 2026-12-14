import { NextFunction, Request, Response } from 'express'
import { fileTypeFromBuffer } from 'file-type'

// Validate image file types
const validateImageFiles = async (request: Request, response: Response, next: NextFunction) => {
    const files = request.files as Express.Multer.File[] | undefined
    if (!files || files.length === 0) {
        return next()
    }

    try {
        for (const file of files) {
            const fileType = await fileTypeFromBuffer(file.buffer)
            if (!fileType || fileType.mime !== file.mimetype) {
                return response.status(400).json({ error: 'One or more files have an invalid image format' })
            }
        }

        next()
    } catch (error) {
        return response.status(500).json({ error: 'Error validating uploaded images' })
    }
}

export { validateImageFiles }
