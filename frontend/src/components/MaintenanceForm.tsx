import { API_BASE } from '../config'
import '../styles/MaintenanceForm.css'
import type React from 'react'
import type { IMaintenance } from '../types/types'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Image from './Image'
import { Alert, Button, Container, Form } from 'react-bootstrap'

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
    const [imageError, setImageError] = useState<string>('')

    const navigate = useNavigate()
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Update form data when maintenance changes
    useEffect(() => {
        setFormData(maintenance ?? {})
        setNewImages([])
        setRemoveImageIds([])
        setImageError('')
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
        setRemoveImageIds((prevImageIds) => [...prevImageIds, imageId])
    }

    // Restore deleted images
    const handleUndoDelete = () => {
        setRemoveImageIds([])
    }

    return (
        <div className='maintenance-form-page'>
            <Container className='mf-container'>
                {/* Maintenance form fields */}
                <Form className='mf-panel' onSubmit={(event) => event.preventDefault()}>
                    <div className='mf-fields'>
                        <Form.Group className='mf-field mf-field-wide' controlId='title'>
                            <Form.Label>Title</Form.Label>
                            <Form.Control
                                type='text'
                                name='title'
                                value={formData.title ?? ''}
                                onChange={handleFormData}
                                required
                            />
                        </Form.Group>
                        <Form.Group className='mf-field' controlId='maintenanceDate'>
                            <Form.Label>Date</Form.Label>
                            <Form.Control
                                type='date'
                                name='maintenanceDate'
                                value={formData.maintenanceDate ?? ''}
                                onChange={handleFormData}
                                required
                            />
                        </Form.Group>
                        <Form.Group className='mf-field' controlId='mileage'>
                            <Form.Label>Mileage (km)</Form.Label>
                            <Form.Control
                                type='number'
                                inputMode='numeric'
                                name='mileage'
                                min='0'
                                step='1'
                                value={formData.mileage ?? ''}
                                onChange={handleFormData}
                                required
                            />
                        </Form.Group>
                        <Form.Group className='mf-field' controlId='cost'>
                            <Form.Label>Cost (€)</Form.Label>
                            <Form.Control
                                type='number'
                                inputMode='decimal'
                                name='cost'
                                min='0'
                                step='0.01'
                                value={formData.cost ?? ''}
                                onChange={handleFormData}
                                required
                            />
                        </Form.Group>
                        <Form.Group className='mf-field mf-field-wide' controlId='description'>
                            <Form.Label>Description</Form.Label>
                            <Form.Control
                                as='textarea'
                                name='description'
                                value={formData.description ?? ''}
                                onChange={handleFormData}
                            />
                        </Form.Group>
                    </div>

                    {/* Saved images */}
                    <div>
                        {savedImages.length > 0
                        && (
                            <>
                                <p className='mf-section-title'>Saved images</p>
                                <div className='mf-image-grid'>
                                    {savedImages.map((image) => (
                                        <div key={image._id} className='mf-image-card'>
                                            <div className='mf-image-frame'>
                                                <Image
                                                    name={image.name}
                                                    imgUrl={`${API_BASE}/api/images/${image._id}/file`}
                                                />
                                            </div>
                                            <Button
                                                type='button'
                                                className='mf-btn-danger'
                                                size='sm'
                                                onClick={() => handleDeleteSavedImage(image._id)}
                                            >
                                                Delete
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                    {removeImageIds.length > 0
                    && (
                        <p className='mf-note'>
                            <span>{removeImageIds.length} image(s) will be deleted when you save.</span>
                            <Button
                                type='button'
                                className='mf-btn-primary'
                                size='sm'
                                onClick={handleUndoDelete}
                            >
                                Undo
                            </Button>
                        </p>
                    )}

                    {/* New images */}
                    <Form.Group className='mt-4' controlId='images'>
                        <Form.Label>Maintenance images</Form.Label>
                        <Form.Control
                            type='file'
                            name='images'
                            accept='image/jpeg,image/png,image/webp'
                            multiple
                            ref={fileInputRef}
                            onChange={handleImageSelect}
                        />
                        {
                            newImages.length > 0
                            && <p className='mf-note'>{newImages.length} new image(s) selected</p>
                        }
                        {previewUrls.length > 0
                        && (
                            <div className='mf-image-grid'>
                                {previewUrls.map((url, index) => (
                                    <div key={url} className='mf-image-card'>
                                        <div className='mf-image-frame'>
                                            <img
                                                className='mf-preview'
                                                src={url}
                                                alt={
                                                    newImages[index]?.name
                                                    ?? `Preview ${index + 1}`
                                                }
                                            />
                                        </div>
                                        <Button
                                            type='button'
                                            className='mf-btn-primary'
                                            size='sm'
                                            onClick={() => handleRemoveImage(index)}
                                        >
                                            Remove
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                        {
                            imageError
                            && <Alert variant='danger' className='mt-2'>{imageError}</Alert>
                        }
                    </Form.Group>
                </Form>

                {/* Form action buttons */}
                <div className='mf-actions'>
                    <Button
                        className='mf-btn-primary'
                        onClick={() => id
                            ? navigate(`/bicycles/${bicycleId}/maintenances/${id}`)
                            : navigate(`/bicycles/${bicycleId}`)
                        }
                    >
                        Cancel
                    </Button>
                    <Button
                        className='mf-btn-primary'
                        onClick={() => handleSave({
                            ...formData,
                            _id: maintenance?._id ?? '',
                            title: formData.title ?? '',
                            bicycle: bicycleId,
                            maintenanceDate: formData.maintenanceDate ?? '',
                            mileage: formData.mileage,
                            cost: formData.cost,

                        }, newImages, removeImageIds)}
                    >
                        Save
                    </Button>
                </div>

                {/* Display messages */}
                {
                    message
                    && <Alert variant='success'>
                        {message}
                    </Alert>
                }
                {
                    errorMessage
                    && <Alert variant='danger'>
                        {errorMessage}
                    </Alert>
                }
            </Container>
        </div>
    )
}

export default MaintenanceForm
