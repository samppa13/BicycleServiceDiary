import multer, { Multer } from 'multer'

export const ALLOWED_IMAGE_TYPES: Record<string, string> = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp'
}

// Keep uploaded images in memory; they are saved to MongoDB by the upload route.
// A MongoDB document can be at most 16 MB, so limit the size of each image.
const upload: Multer = multer({
    storage: multer.memoryStorage(),
    limits: { files: 10, fileSize: 5 * 1024 * 1024 },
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
