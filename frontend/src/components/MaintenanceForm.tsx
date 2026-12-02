import type React from 'react'
import type { IMaintenance } from '../types/types'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Image from './Image'

interface MaintenanceFormProps {
    maintenance?: IMaintenance
    message: string
    errorMessage: string
    bicycleId: string
    handleSave: (maintenance: IMaintenance, newImages: File[], removeImageIds: string[]) => void
}

const MaintenanceForm: React.FC<MaintenanceFormProps> = ({ maintenance, message, errorMessage, bicycleId, handleSave}) => {
    const [formData, setFormData] = useState<Partial<IMaintenance>>(maintenance ?? {})
    const [newImages, setNewImages] = useState<File[]>([])
    const [previewUrls, setPreviewUrls] = useState<string[]>([])
    const [removeImageIds, setRemoveImageIds] = useState<string[]>([])
    const [imageError, setImaageError] = useState<string>('')

    const navigate = useNavigate()
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Update form data when maintenance changes
    useEffect(() => {
        setFormData(maintenance ?? {})
        setNewImages([])
        setRemoveImageIds([])
        setImaageError('')
    }, [maintenance])

    // Create image preview URLs
    useEffect(() => {
        const urls = newImages.map((file) => URL.createObjectURL(file))
        setPreviewUrls(urls)

        return () => {
            urls.forEach((url) => URL.revokeObjectURL(url))
        }
    }, [newImages])

    const id = maintenance?._id

    const savedImages = (maintenance?.images ?? []).filter(
        (image) => !removeImageIds.includes(image._id)
    )

    // Handle form input changes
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
            (file) => !['image/jpg', 'image/png', 'image/webp'].includes(file.type)
        )
        if (invalidType.length > 0) {
            setImaageError(`Unsupported file type: ${invalidType.map((file) => file.name).join(', ')}. Allowed JPG, PNG and WebP.`)
            event.target.value = ''
            setNewImages([])
            return
        }

        setImaageError('')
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
        setRemoveImageIds((prevImageIds) => [...prevImageIds, imageId])
    }

    // Restore deleted images
    const handleUndoDelete = () => {
        setRemoveImageIds([])
    }

    return (
        <div>
            {/* Maintenance form fields */}
            <form>
                <div>
                    <label htmlFor='title'>Title</label>
                    <input
                        type='text'
                        name='title'
                        id='title'
                        value={formData.title ?? ''}
                        onChange={handleFormData}
                        required
                    />
                </div>
                <div>
                    <label htmlFor='maintenanceDate'>Date</label>
                    <input
                        type='date'
                        name='maintenanceDate'
                        id='maintenanceDate'
                        value={formData.maintenanceDate ?? ''}
                        onChange={handleFormData}
                        required
                    />
                </div>
                <div>
                    <label htmlFor='mileage'>Mileage (km)</label>
                    <input
                        type='number'
                        name='mileage'
                        id='mileage'
                        min='0'
                        step='1'
                        value={formData.mileage ?? ''}
                        onChange={handleFormData}
                        required
                    />
                </div>
                <div>
                    <label htmlFor='cost'>Cost (€)</label>
                    <input
                        type='number'
                        name='cost'
                        id='cost'
                        min='0'
                        step='0.01'
                        value={formData.cost ?? ''}
                        onChange={handleFormData}
                        required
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
                {removeImageIds.length > 0
                && (
                    <p>
                        {removeImageIds.length} image(s) will be deleted when you seve.{' '}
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
                    <label htmlFor='images'>Maintenace images</label>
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
                                    <div style={{
                                        height: '100px',
                                        overflow: 'hidden'
                                    }}>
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

            {/* Form action buttons */}
            <button onClick={() => id
                ? navigate(`/bicycles/${bicycleId}/maintenances/${id}`)
                : navigate(`/bicycles/${bicycleId}`)
            }>
                Cancel
            </button>
            <button onClick={() => handleSave({
                ...formData,
                _id: maintenance?._id ?? '',
                title: formData.title ?? '',
                bicycle: bicycleId,
                maintenanceDate: formData.maintenanceDate ?? '',
                mileage: formData.mileage,
                cost: formData.cost,

            }, newImages, removeImageIds)}>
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

export default MaintenanceForm
