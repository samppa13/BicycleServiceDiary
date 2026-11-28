import { Request, Response, Router } from 'express'
import { JwtPayload } from 'jsonwebtoken'
import { verifyToken } from '../middleware/auth'
import upload from '../middleware/multer-config'
import { validateImageFiles } from '../validators/imageValidation'
import { IImage, Image } from '../models/Image'
import fs from 'fs'
import uploadErrorHandler from '../middleware/error'
import path from 'path'
import { IMAGES_DIR } from '../config/paths'

const router: Router = Router()

interface AuthRequest extends Request {
    user?: JwtPayload
}

// Get image file by ID
router.get('/:id/file', verifyToken, async (request: AuthRequest, response: Response) => {
    try {
        const image: IImage | null = await Image.findOne({
            _id: request.params.id,
            owner: request.user?.id
        })
        if (!image) {
            response.status(404).json({ error: 'Image not found' })
            return
        }

        const userDir = path.resolve(IMAGES_DIR, image.owner.toString())
        const filePath = path.resolve(userDir, image.name)
        // Check that the file belongs to user
        if (!filePath.startsWith(userDir + path.sep)) {
            response.status(400).json({ error: 'Invalid path' })
            return
        }

        try {
            await fs.promises.access(filePath)
        } catch (error) {
            response.status(404).json({ error: 'File missing on server' })
            return
        }

        response.sendFile(filePath)
    } catch (error) {
        response.status(500).json({ error: 'Error fetching image' })
    }
})

// Upload images
router.post('/upload',
    verifyToken,
    upload.array('images', 10),
    validateImageFiles,
    async (request: AuthRequest, response: Response) => {
        const files = request.files as Express.Multer.File[] | undefined
        if (!files || files.length === 0) {
            response.status(400).json({ error: 'No files uploaded' })
            return
        }

        try {
            // Save image information
            const images: IImage[] = await Image.insertMany(
                files.map((file) => ({
                    name: file.filename,
                    owner: request.user?.id
                }))
            )

            response.status(201).json({
                message: 'Images uploaded successfully',
                images
            })
        } catch (error) {
            // Remove uploaded files if saving to the database fails
            await Promise.all(files.map(async (file) => {
                try {
                    await fs.promises.unlink(file.path)
                } catch {}
            }))
            response.status(500).json({ error: 'Error uploading images' })
        }
    },
    uploadErrorHandler
)

// Delete images and their files
router.delete('/', verifyToken, async (request: AuthRequest, response: Response) => {
    try {
        const imageIds: string[] = request.body.imageIds
        if (!Array.isArray(imageIds) || imageIds.length === 0) {
            response.status(400).json({ error: 'Image ids must be a non-empty array'})
            return
        }

        // Find images belonging to the user
        const images: IImage[] = await Image.find({
            _id: { $in: imageIds },
            owner: request.user?.id
        })
        if (images.length === 0) {
            response.status(404).json({ error: 'Images not found' })
            return
        }

        // Delete the database records
        await Image.deleteMany({
            _id: { $in: images.map((image) => image._id) }
        })

        // Delete image files
        await Promise.allSettled(
            images.map((image) =>
                fs.promises.unlink(
                    path.resolve(IMAGES_DIR, image.owner.toString(), image.name)
                )
            )
        )

        response.status(200).json({ message: 'Images deleted successfully' })
    } catch (error) {
        response.status(500).json({ error: 'Error deleting images' })
    }
})

export default router
