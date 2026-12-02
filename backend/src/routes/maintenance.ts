import { Request, Response, Router } from 'express'
import { JwtPayload } from 'jsonwebtoken'
import { verifyToken } from '../middleware/auth'
import { IMaintenance, Maintenance } from '../models/Maintenance'
import mongoose from 'mongoose'
import { Bicycle, IBicycle } from '../models/Bicycle'
import { IImage, Image } from '../models/Image'
import fs from 'fs'
import path from 'path'
import { IMAGES_DIR } from '../config/paths'

const router: Router = Router()

interface AuthRequest extends Request {
    user?: JwtPayload
}

// Get all maintenances for the authenticated user
router.get('/', verifyToken, async (request: AuthRequest, response: Response) => {
    try {
        const maintenances: IMaintenance[] = await Maintenance.find({
            owner: request.user?.id
        }).sort({
            maintenanceDate: -1,
            _id: -1
        }).populate('bicycle', '_id brand modelName')

        response.status(200).json(maintenances)
    } catch (error) {
        response.status(500).json({ error: 'Error fetching maintenances' })
    }
})

// Get a maintenance by ID
router.get('/:id', verifyToken, async (request: AuthRequest, response: Response) => {
    try {
        const id = Array.isArray(request.params.id) ? request.params.id[0] : request.params.id
        if (!mongoose.Types.ObjectId.isValid(id)) {
            response.status(404).json({ error: 'Maintenance not found' })
            return
        }

        const maintenace: IMaintenance | null = await Maintenance.findOne({
            _id: id,
            owner: request.user?.id
        }).populate(
            'bicycle',
            '_id brand modelName'
        ).populate('images')
        if (!maintenace) {
            response.status(404).json({ error: 'Maintenance not found' })
            return
        }

        response.status(200).json(maintenace)
    } catch (error) {
        response.status(500).json({ error: 'Error fetching maintenance' })
    }
})

// Create a maintenance
router.post('/', verifyToken, async (request: AuthRequest, response: Response) => {
    try {
        const {
            title,
            bicycle,
            maintenanceDate,
            mileage,
            cost,
            description,
            images
        } = request.body
        const userId = request.user?.id

        if (!title || !bicycle || !maintenanceDate || mileage == null || cost == null) {
            response.status(400).json({ error: 'Maintenance must have a title, bicycle, date, mileage and cost' })
            return
        }

        // Check that bicycle belongs to the authenticated user
        const bicycleExists = await Bicycle.exists({
            _id: bicycle,
            owner: userId
        })
        if (!bicycleExists) {
            response.status(404).json({ error: 'Bicycle not found' })
            return
        }

        const newMaintenace: IMaintenance = new Maintenance({
            title,
            bicycle,
            maintenanceDate,
            mileage,
            cost,
            description,
            owner: userId,
            images
        })
        await newMaintenace.save()

        response.status(201).json(newMaintenace)
    } catch (error) {
        response.status(500).json({ error: 'Error creating maintenance' })
    }
})

// Update a maintenance
router.put('/:id', verifyToken, async (request: AuthRequest, response: Response) => {
    try {
        const {
            title,
            maintenanceDate,
            mileage,
            cost,
            description,
            images
        } = request.body
        if (!title || !maintenanceDate || !mileage || !cost) {
            response.status(400).json({ error: 'Maintenance must have a title, date, mileage and cost' })
            return
        }

        const updatedMaintenance: IMaintenance | null = await Maintenance.findOneAndUpdate(
            {
                _id: request.params.id,
                owner: request.user?.id
            },
            {
                title,
                maintenanceDate,
                mileage,
                cost,
                description,
                images
            },
            {
                returnDocument: 'after',
                runValidators: true
            }
        )
        if (!updatedMaintenance) {
            response.status(404).json({ error: 'Maintenance not found' })
            return
        }

        response.status(200).json(updatedMaintenance)
    } catch (error) {
        response.status(500).json({ error: 'Error updating maintenance' })
    }
})

// Delete a maintenance and its images
router.delete('/:id', verifyToken, async (request: AuthRequest, response: Response) => {
    try {
        const maintenance: IMaintenance | null = await Maintenance.findOne({
            _id: request.params.id,
            owner: request.user?.id
        })
        if (!maintenance) {
            response.status(404).json({ error: 'Maintenace not found' })
            return
        }

        const images: IImage[] = await Image.find({
            _id: { $in: maintenance.images },
            owner: request.user?.id
        })

        await maintenance.deleteOne()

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
            console.log(`Error deleting maintenance images: ${error}`)
        }

        response.status(200).json({ message: 'Maintenance deleted successfully' })
    } catch (error) {
        response.status(500).json({ error: 'Error deleting maintenance' })
    }
})

export default router
