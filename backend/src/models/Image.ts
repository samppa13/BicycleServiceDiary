import mongoose, { Schema } from 'mongoose'

// Interface for Image
interface IImage {
    _id: mongoose.Types.ObjectId
    name: string
    owner: mongoose.Types.ObjectId
    data?: Buffer
    contentType: string
    createdAt: Date
}

// Define the Mongoose schema for a Image
const imageSchema: Schema = new Schema({
    name: { type: String, required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // Image bytes are stored in the database so they survive server restarts.
    // Not returned by default, so populate() and lists stay small.
    data: { type: Buffer, required: true, select: false },
    contentType: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
})

// Create Mongoose model for Image
const Image: mongoose.Model<IImage> = mongoose.model<IImage>('Image', imageSchema)

// Export the model and interface
export {Image, IImage}
