import { Request, Response, Router } from 'express'
import { JwtPayload } from 'jsonwebtoken'
import { verifyToken } from '../middleware/auth'
import upload, { ALLOWED_IMAGE_TYPES } from '../middleware/multer-config'
import { validateImageFiles } from '../validators/imageValidation'
import { IImage, Image } from '../models/Image'
import uploadErrorHandler from '../middleware/error'
import { v4 as uuidv4 } from 'uuid'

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
        }).select('+data')
        if (!image) {
            response.status(404).json({ error: 'Image not found' })
            return
        }

        if (!image.data) {
            response.status(404).json({ error: 'File missing on server' })
            return
        }

        response.type(image.contentType).send(image.data)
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
            // Save images and their information to the database
            const images: IImage[] = await Image.insertMany(
                files.map((file) => ({
                    name: `${uuidv4()}${ALLOWED_IMAGE_TYPES[file.mimetype]}`,
                    owner: request.user?.id,
                    data: file.buffer,
                    contentType: file.mimetype
                }))
            )

            response.status(201).json({
                message: 'Images uploaded successfully',
                // Leave the image bytes out of the response
                images: images.map(({ _id, name, owner, createdAt }) => ({ _id, name, owner, createdAt }))
            })
        } catch (error) {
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

        // Delete the images from the database
        await Image.deleteMany({
            _id: { $in: images.map((image) => image._id) }
        })

        response.status(200).json({ message: 'Images deleted successfully' })
    } catch (error) {
        response.status(500).json({ error: 'Error deleting images' })
    }
})

export default router
