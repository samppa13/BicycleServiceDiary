import type React from 'react'
import type { IBicycle } from '../types/types'
import { useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import Image from './Image'

interface BicycleFormProps {
    bicycle?: IBicycle
    message: string
    errorMessage: string
    handleSave: (bicycle: IBicycle, newImages: File[], removedImageIds: string[]) => void
}

const BicycleForm: React.FC<BicycleFormProps> = ({ bicycle, message, errorMessage, handleSave }) => {
    const [formData, setFormData] = useState<Partial<IBicycle>>(bicycle ?? {})
    const [newImages, setNewImages] = useState<File[]>([])
    const [previewUrls, setPreviewUrls] = useState<string[]>([])
    const [removedImageIds, setRemovedImageIds] = useState<string[]>([])
    const [imageError, setImageError] = useState<string>('')

    const navigate = useNavigate()
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Update form when bicycle changes
    useEffect(() => {
        setFormData(bicycle ?? {})
        setNewImages([])
        setRemovedImageIds([])
        setImageError('')
    }, [bicycle])

    // Create image preview URLs
    useEffect(() => {
        const urls = newImages.map((file) => URL.createObjectURL(file))
        setPreviewUrls(urls)

        return () => {
            urls.forEach((url) => URL.revokeObjectURL(url))
        }
    }, [newImages])

    const id = bicycle?._id

    const savedImages = (bicycle?.images ?? []).filter(
        (image) => !removedImageIds.includes(image._id)
    )

    const handleFormData = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = event.target

        setFormData((prev) => ({
            ...prev,
            [name]: event.target.type === 'number'
                ? value === '' ? undefined : Number(value)
                : value
        }))
    }

    const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files: File[] = Array.from(event.target.files ?? [])

        const invalidType = files.filter(
            (file) => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
        )
        if (invalidType.length > 0) {
            setImageError(`Unsupported file type: ${invalidType.map((file) => file.name).join(', ')}. Allowed JPG, PNG and WebP.`)
            event.target.value = ''
            setNewImages([])
            return
        }

        setImageError('')
        setNewImages(files)
    }

    // Remove selected image
    const handleRemoveImage = (index: number) => {
        const updatedImages = newImages.filter((_, i) => i !== index)
        setNewImages(updatedImages)

        if (fileInputRef.current) {
            const dataTransfer = new DataTransfer()
            updatedImages.forEach((file) => dataTransfer.items.add(file))
            fileInputRef.current.files = dataTransfer.files
        }
    }

    // Mark a saved image for removal
    const handleDeleteSavedImage = (imageId: string) => {
        setRemovedImageIds((prevImageIds) => [...prevImageIds, imageId])
    }

    // Restore deleted images
    const handleUndoDelete = () => {
        setRemovedImageIds([])
    }

    return (
        <div>
            {/* Bicycle information fields */}
            <form>
                <div>
                    <label htmlFor='brand'>Brand</label>
                    <input
                        type='text'
                        name='brand'
                        id='brand'
                        value={formData.brand ?? ''}
                        onChange={handleFormData}
                        required
                    />
                </div>
                <div>
                    <label htmlFor='modelName'>Model</label>
                    <input
                        type='text'
                        name='modelName'
                        id='modelName'
                        value={formData.modelName ?? ''}
                        onChange={handleFormData}
                        required
                    />
                </div>
                <div>
                    <label htmlFor='bicycleType'>Type</label>
                    <input
                        type='text'
                        name='bicycleType'
                        id='bicycleType'
                        value={formData.bicycleType ?? ''}
                        onChange={handleFormData}
                        required
                    />
                </div>
                <div>
                    <label htmlFor='modelYear'>Model year</label>
                    <input
                        type='number'
                        name='modelYear'
                        id='modelYear'
                        value={formData.modelYear ?? ''}
                        onChange={handleFormData}
                    />
                </div>
                <div>
                    <label htmlFor='description'>Description</label>
                    <textarea
                        name='description'
                        id='description'
                        value={formData.description ?? ''}
                        onChange={handleFormData}
                    ></textarea>
                </div>
                <div>
                    <label htmlFor='serialNumber'>Serial number</label>
                    <input
                        type='text'
                        name='serialNumber'
                        id='serialNumber'
                        value={formData.serialNumber ?? ''}
                        onChange={handleFormData}
                    />
                </div>
                <div>
                    <label htmlFor='purchaseDate'>Purchase date</label>
                    <input
                        type='date'
                        name='purchaseDate'
                        id='purchaseDate'
                        value={formData.purchaseDate ?? ''}
                        onChange={handleFormData}
                    />
                </div>
                <div>
                    <label htmlFor='purchasePrice'>Purchase price</label>
                    <input
                        type='number'
                        name='purchasePrice'
                        id='purchasePrice'
                        value={formData.purchasePrice ?? ''}
                        onChange={handleFormData}
                    />
                </div>
                <div>
                    <label htmlFor='color'>Color</label>
                    <input
                        type='text'
                        name='color'
                        id='color'
                        value={formData.color ?? ''}
                        onChange={handleFormData}
                    />
                </div>
                <div>
                    <label htmlFor='frameSize'>Frame size</label>
                    <input
                        type='text'
                        name='frameSize'
                        id='frameSize'
                        value={formData.frameSize ?? ''}
                        onChange={handleFormData}
                    />
                </div>
                <div>
                    <label htmlFor='wheelSize'>Wheel size</label>
                    <input
                        type='text'
                        name='wheelSize'
                        id='wheelSize'
                        value={formData.wheelSize ?? ''}
                        onChange={handleFormData}
                    />
                </div>

                {/* Saved images */}
                <div>
                    {savedImages.length > 0
                    && (
                        <>
                            <p>Saved images</p>
                            {savedImages.map((image) => (
                                <div key={image._id}>
                                    <div style={{
                                        height: '100px',
                                        overflow: 'hidden'
                                    }}>
                                        <Image
                                            name={image.name}
                                            imgUrl={`http://localhost:1234/api/images/${image._id}/file`}
                                        />
                                    </div>
                                    <button
                                        type='button'
                                        onClick={() => handleDeleteSavedImage(image._id)}
                                    >
                                        Delete
                                    </button>
                                </div>
                            ))}
                        </>
                    )}
                </div>
                {removedImageIds.length > 0
                && (
                    <p>
                        {removedImageIds.length} image(s) will be deleted when you save.{' '}
                        <button
                            type='button'
                            onClick={handleUndoDelete}
                        >
                            Undo
                        </button>
                    </p>
                )}

                {/* New images */}
                <div>
                    <label htmlFor='images'>Bicycle images</label>
                    <input
                        type='file'
                        name='images'
                        id='images'
                        accept='image/jpeg,image/png,image/webp'
                        multiple
                        ref={fileInputRef}
                        onChange={handleImageSelect}
                    />
                    {
                        newImages.length > 0
                        && <p>{newImages.length} new image(s) selected</p>
                    }
                    {previewUrls.length > 0
                    && (
                        <div>
                            {previewUrls.map((url, index) => (
                                <div key={url}>
                                    <div
                                        style={{
                                            height: '100px',
                                            overflow: 'hidden'
                                        }}
                                    >
                                        <img
                                            src={url}
                                            alt={
                                                newImages[index]?.name
                                                ?? `Preview ${index + 1}`
                                            }
                                            style={{
                                                width: '100%',
                                                height: '100%',
                                                objectFit: 'contain',
                                                display: 'block'
                                            }}
                                        />
                                    </div>
                                    <button
                                        type='button'
                                        onClick={() => handleRemoveImage(index)}
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                    {
                        imageError
                        && <p style={{ color: 'red' }}>{imageError}</p>
                    }
                </div>
            </form>

            {/* Form actions */}
            <button onClick={() => id ? navigate(`/bicycles/${id}`) : navigate('/')}>
                Cancel
            </button>
            <button onClick={() => handleSave({
                ...formData,
                _id: bicycle?._id ?? '',
                brand: formData.brand ?? '',
                modelName: formData.modelName ?? '',
                bicycleType: formData.bicycleType ?? ''
            }, newImages, removedImageIds)}>
                Save
            </button>

            {/* Display messages */}
            {
                message
                && <p style={{ color: 'green' }}>
                    {message}
                </p>
            }
            {
                errorMessage
                && <p style={{ color: 'red' }}>
                    {errorMessage}
                </p>
            }
        </div>
    )
}

export default BicycleForm
