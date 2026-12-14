import { API_BASE } from '../config'
import '../styles/BicycleForm.css'
import type React from 'react'
import type { IBicycle } from '../types/types'
import { useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import Image from './Image'
import { Alert, Button, Container, Form } from 'react-bootstrap'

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
        <div className='bicycle-form-page'>
            <Container className='bf-container'>
                {/* Bicycle information fields */}
                <Form className='bf-panel' onSubmit={(event) => event.preventDefault()}>
                    <div className='bf-fields'>
                        <Form.Group className='bf-field' controlId='brand'>
                            <Form.Label>Brand</Form.Label>
                            <Form.Control
                                type='text'
                                name='brand'
                                value={formData.brand ?? ''}
                                onChange={handleFormData}
                                required
                            />
                        </Form.Group>
                        <Form.Group className='bf-field' controlId='modelName'>
                            <Form.Label>Model</Form.Label>
                            <Form.Control
                                type='text'
                                name='modelName'
                                value={formData.modelName ?? ''}
                                onChange={handleFormData}
                                required
                            />
                        </Form.Group>
                        <Form.Group className='bf-field' controlId='bicycleType'>
                            <Form.Label>Type</Form.Label>
                            <Form.Control
                                type='text'
                                name='bicycleType'
                                value={formData.bicycleType ?? ''}
                                onChange={handleFormData}
                                required
                            />
                        </Form.Group>
                        <Form.Group className='bf-field' controlId='modelYear'>
                            <Form.Label>Model year</Form.Label>
                            <Form.Control
                                type='number'
                                inputMode='numeric'
                                name='modelYear'
                                value={formData.modelYear ?? ''}
                                onChange={handleFormData}
                            />
                        </Form.Group>
                        <Form.Group className='bf-field bf-field-wide' controlId='description'>
                            <Form.Label>Description</Form.Label>
                            <Form.Control
                                as='textarea'
                                name='description'
                                value={formData.description ?? ''}
                                onChange={handleFormData}
                            />
                        </Form.Group>
                        <Form.Group className='bf-field' controlId='serialNumber'>
                            <Form.Label>Serial number</Form.Label>
                            <Form.Control
                                type='text'
                                name='serialNumber'
                                value={formData.serialNumber ?? ''}
                                onChange={handleFormData}
                            />
                        </Form.Group>
                        <Form.Group className='bf-field' controlId='purchaseDate'>
                            <Form.Label>Purchase date</Form.Label>
                            <Form.Control
                                type='date'
                                name='purchaseDate'
                                value={formData.purchaseDate ?? ''}
                                onChange={handleFormData}
                            />
                        </Form.Group>
                        <Form.Group className='bf-field' controlId='purchasePrice'>
                            <Form.Label>Purchase price</Form.Label>
                            <Form.Control
                                type='number'
                                inputMode='decimal'
                                name='purchasePrice'
                                value={formData.purchasePrice ?? ''}
                                onChange={handleFormData}
                            />
                        </Form.Group>
                        <Form.Group className='bf-field' controlId='color'>
                            <Form.Label>Color</Form.Label>
                            <Form.Control
                                type='text'
                                name='color'
                                value={formData.color ?? ''}
                                onChange={handleFormData}
                            />
                        </Form.Group>
                        <Form.Group className='bf-field' controlId='frameSize'>
                            <Form.Label>Frame size</Form.Label>
                            <Form.Control
                                type='text'
                                name='frameSize'
                                value={formData.frameSize ?? ''}
                                onChange={handleFormData}
                            />
                        </Form.Group>
                        <Form.Group className='bf-field' controlId='wheelSize'>
                            <Form.Label>Wheel size</Form.Label>
                            <Form.Control
                                type='text'
                                name='wheelSize'
                                value={formData.wheelSize ?? ''}
                                onChange={handleFormData}
                            />
                        </Form.Group>
                    </div>

                    {/* Saved images */}
                    <div>
                        {savedImages.length > 0
                        && (
                            <>
                                <p className='bf-section-title'>Saved images</p>
                                <div className='bf-image-grid'>
                                    {savedImages.map((image) => (
                                        <div key={image._id} className='bf-image-card'>
                                            <div className='bf-image-frame'>
                                                <Image
                                                    name={image.name}
                                                    imgUrl={`${API_BASE}/api/images/${image._id}/file`}
                                                />
                                            </div>
                                            <Button
                                                type='button'
                                                className='bf-btn-danger'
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
                    {removedImageIds.length > 0
                    && (
                        <p className='bf-note'>
                            <span>{removedImageIds.length} image(s) will be deleted when you save.</span>
                            <Button
                                type='button'
                                className='bf-btn-primary'
                                size='sm'
                                onClick={handleUndoDelete}
                            >
                                Undo
                            </Button>
                        </p>
                    )}

                    {/* New images */}
                    <Form.Group className='mt-4' controlId='images'>
                        <Form.Label>Bicycle images</Form.Label>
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
                            && <p className='bf-note'>{newImages.length} new image(s) selected</p>
                        }
                        {previewUrls.length > 0
                        && (
                            <div className='bf-image-grid'>
                                {previewUrls.map((url, index) => (
                                    <div key={url} className='bf-image-card'>
                                        <div className='bf-image-frame'>
                                            <img
                                                className='bf-preview'
                                                src={url}
                                                alt={
                                                    newImages[index]?.name
                                                    ?? `Preview ${index + 1}`
                                                }
                                            />
                                        </div>
                                        <Button
                                            type='button'
                                            className='bf-btn-primary'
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

                {/* Form actions */}
                <div className='bf-actions'>
                    <Button className='bf-btn-primary' onClick={() => id ? navigate(`/bicycles/${id}`) : navigate('/')}>
                        Cancel
                    </Button>
                    <Button className='bf-btn-primary' onClick={() => handleSave({
                        ...formData,
                        _id: bicycle?._id ?? '',
                        brand: formData.brand ?? '',
                        modelName: formData.modelName ?? '',
                        bicycleType: formData.bicycleType ?? ''
                    }, newImages, removedImageIds)}>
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

export default BicycleForm
