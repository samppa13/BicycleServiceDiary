import { Request, Response, Router } from 'express'
import { JwtPayload } from 'jsonwebtoken'
import { verifyToken } from '../middleware/auth'
import { Bicycle, IBicycle } from '../models/Bicycle'
import mongoose from 'mongoose'
import { IImage, Image } from '../models/Image'
import fs from 'fs'
import path from 'path'
import { IMAGES_DIR } from '../config/paths'
import { Maintenance } from '../models/Maintenance'

const router: Router = Router()

interface AuthRequest extends Request {
    user?: JwtPayload
}

// Create a bicycle
router.post('/', verifyToken, async (request: AuthRequest, response: Response) => {
    try {
        const {
            brand,
            modelName,
            bicycleType,
            modelYear,
            description,
            serialNumber,
            purchaseDate,
            purchasePrice,
            color,
            frameSize,
            wheelSize,
            images
        } = request.body
        const userId = request.user?.id

        if (!brand || !modelName || !bicycleType) {
            response.status(400).json({ error: 'Bicycle must have a brand, model and type' })
            return
        }

        const newBicycle: IBicycle = new Bicycle({
            brand,
            modelName,
            bicycleType,
            modelYear,
            description,
            serialNumber,
            purchaseDate,
            purchasePrice,
            color,
            frameSize,
            wheelSize,
            owner: userId,
            images
        })
        await newBicycle.save()
        response.status(201).json(newBicycle)
    } catch (error) {
        response.status(500).json({ error: 'Error creating bicycle' })
    }
})

// Get a bicycle with its maintenance history
router.get('/:id', verifyToken, async (request: AuthRequest, response: Response) => {
    try {
        const id = Array.isArray(request.params.id) ? request.params.id[0] : request.params.id
        if (!mongoose.Types.ObjectId.isValid(id)) {
            response.status(404).json({ error: 'Bicycle not found' })
            return
        }

        const bicycle: IBicycle | null = await Bicycle.findOne({
            _id: id,
            owner: request.user?.id
        }).populate('images')
        if (!bicycle) {
            response.status(404).json({ error: 'Bicycle not found' })
            return
        }

        const maintenances = await Maintenance.find({
            bicycle: bicycle._id,
            owner: request.user?.id
        }).sort({
            maintenanceDate: -1,
            _id: -1
        })

        response.status(200).json({
            ...bicycle.toObject(),
            maintenances
        })
    } catch (error) {
        response.status(500).json({ error: 'Error fetching bicycle'})
    }
})

// Get all bicycles with their latest maintenances
router.get('/', verifyToken, async (request: AuthRequest, response: Response) => {
    try {
        const bicycles = await Bicycle.find({ owner: request.user?.id })
        .select('_id brand modelName bicycleType images')
        .populate('images', '_id name')

        const bicycleIds = bicycles.map((bicycle) => bicycle._id)
        const allMaintenances = await Maintenance.find({
            bicycle: { $in: bicycleIds },
            owner: request.user?.id
        }).select(
            'title bicycle maintenanceDate mileage cost'
        ).sort({
            maintenanceDate: -1,
            _id: -1
        })
        const cycles = bicycles.map((bicycle) => ({
            _id: bicycle._id,
            brand: bicycle.brand,
            modelName: bicycle.modelName,
            bicycleType: bicycle.bicycleType,
            images: bicycle.images,
            maintenances: allMaintenances.filter((maintenance) =>
                    maintenance.bicycle.equals(bicycle._id)
            ).slice(0, 3)
        }))

        response.status(200).json(cycles)
    } catch (error) {
        response.status(500).json({ error: 'Error fetching bicycles' })
    }
})

// Update a bicycle
router.put('/:id', verifyToken, async (request: AuthRequest, response: Response) => {
    try {
        const {
            brand,
            modelName,
            bicycleType,
            modelYear,
            description,
            serialNumber,
            purchaseDate,
            purchasePrice,
            color,
            frameSize,
            wheelSize,
            images
        } = request.body
        if (!brand || !modelName || !bicycleType) {
            response.status(400).json({ error: 'Bicycle must have a brand, model and type' })
            return
        }
    
        const updatedBicycle: IBicycle | null = await Bicycle.findOneAndUpdate(
            {
                _id: request.params.id,
                owner: request.user?.id
            },
            {
                brand,
                modelName,
                bicycleType,
                modelYear,
                description,
                serialNumber,
                purchaseDate,
                purchasePrice,
                color,
                frameSize,
                wheelSize,
                images
            },
            {
                returnDocument: 'after',
                runValidators: true
            }
        )
        if (!updatedBicycle) {
            response.status(404).json({ error: 'Bicycle not found' })
            return
        }
    
        response.status(200).json(updatedBicycle)
    } catch (error) {
        response.status(500).json({ error: 'Error updating bicycle' })
    }
})

// Delete a bicycle, its maintenances and images
router.delete('/:id', verifyToken, async (request: AuthRequest, response: Response) => {
    try {
        const bicycle: IBicycle | null = await Bicycle.findOne({
            _id: request.params.id,
            owner: request.user?.id
        })
        if (!bicycle) {
            response.status(404).json({ error: 'Bicycle not found'})
            return
        }

        const images: IImage[] = await Image.find({
            _id: { $in: bicycle.images },
            owner: request.user?.id
        })

        await Maintenance.deleteMany({
            bicycle: bicycle._id,
            owner: request.user?.id
        })
        await bicycle.deleteOne()

        try {
            await Image.deleteMany({
                _id: { $in: images.map((image) => image._id) },
                owner: request.user?.id
            })

            await Promise.allSettled(
                images.map((image) =>
                    fs.promises.unlink(
                        path.resolve(IMAGES_DIR, image.owner.toString(), image.name)
                    )
                )
            )
        } catch (error) {
            console.log(`Error deleting bicycle images: ${error}`)
        }

        response.status(200).json({ message: 'Bicycle deleted successfully' })
    } catch (error) {
        response.status(500).json({ error: 'Error deleting bicycle' })
    }
})

export default router
