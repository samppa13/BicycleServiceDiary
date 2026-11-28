import { Request } from 'express'
import { JwtPayload } from 'jsonwebtoken'
import multer, { Multer, StorageEngine } from 'multer'
import path from 'path'
import fs from 'fs'
import { v4 as uuidv4 } from 'uuid'
import { IMAGES_DIR } from '../config/paths'

interface AuthRequest extends Request {
    user?: JwtPayload
}

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp'
}

// Configure Multer to store uploaded images in user-specific directories.
const storage: StorageEngine = multer.diskStorage({
    destination: async (request: AuthRequest, _file, callback) => {
        const userDir = path.resolve(IMAGES_DIR, request.user?.id)

        try {
            await fs.promises.mkdir(userDir, { recursive: true })
            callback(null, userDir)
        } catch (error) {
            callback(error as Error, '')
        }
    },
    // Generate unique filenames to prevent naming conflicts.
    filename: (_request, file, callback) => {
        callback(null, `${uuidv4()}${ALLOWED_IMAGE_TYPES[file.mimetype]}`)
    }
})

const upload: Multer = multer({
    storage: storage,
    limits: { files: 10 },
    fileFilter: (_request, file, callback) => {
        if (Object.hasOwn(ALLOWED_IMAGE_TYPES, file.mimetype)) {
            callback(null, true)
        }
        else {
            callback(new Error('Invalid image format'))
        }
    }
})

export default upload
