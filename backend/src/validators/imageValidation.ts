import { NextFunction, Request, Response } from 'express'
import { fileTypeFromFile } from 'file-type'
import fs from 'fs'

// Remove uploaded files
const removeFiles = async (files: Express.Multer.File[]) => {
    await Promise.all(files.map(async (file) => {
        try {
            await fs.promises.unlink(file.path)
        } catch (error) {}
    }))
}

// Validate image file types
const validateImageFiles = async (request: Request, response: Response, next: NextFunction) => {
    const files = request.files as Express.Multer.File[] | undefined
    if (!files || files.length === 0) {
        return next()
    }

    try {
        for (const file of files) {
            const fileType = await fileTypeFromFile(file.path)
            if (!fileType || fileType.mime !== file.mimetype) {
                await removeFiles(files)
                return response.status(400).json({ error: 'One or more files have an invalid image format' })
            }
        }

        next()
    } catch (error) {
        await removeFiles(files)
        return response.status(500).json({ error: 'Error validating uploaded images' })
    }
}

export { validateImageFiles }
