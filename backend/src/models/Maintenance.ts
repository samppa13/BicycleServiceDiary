import mongoose, { Document, Schema } from 'mongoose'

// Interface for Maintenance
interface IMaintenance extends Document {
    title: string
    bicycle: mongoose.Types.ObjectId
    maintenanceDate: string
    mileage: number
    cost: number
    description: string
    owner: mongoose.Types.ObjectId
    images: mongoose.Types.ObjectId[]
}

// Define the Mongoose schema for a Maintenance
const maintenanceSchema: Schema = new Schema(
    {
        title: {
            type: String,
            required: true
        },
        bicycle: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Bicycle',
            required: true
        },
        maintenanceDate: {
            type: String,
            required: true
        },
        mileage: {
            type: Number,
            required: true
        },
        cost: {
            type: Number,
            required: true
        },
        description: {
            type: String,
            default: ''
        },
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        images: {
            type: [mongoose.Schema.Types.ObjectId],
            ref: 'Image'
        }
    },
    {
        timestamps: true
    }
)

// Create Mongoose model for Maintenance
const Maintenance: mongoose.Model<IMaintenance> = mongoose.model<IMaintenance>('Maintenance', maintenanceSchema)

// Export the model and interface
export { Maintenance, IMaintenance }
