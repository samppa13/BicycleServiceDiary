import '../styles/BicycleForm.css'
import { useEffect, useState } from 'react'
import type { IBicycle, IImage } from '../types/types'
import { useNavigate, useParams } from 'react-router-dom'
import { useBicycles } from '../hooks/useBicycles'
import BicycleForm from '../components/BicycleForm'
import { useImages } from '../hooks/useImages'
import { Container } from 'react-bootstrap'

const BicycleFormPage = () => {
    const [bicycle, setBicycle] = useState<IBicycle | undefined>(undefined)
    const [notFound, setNotFound] = useState<boolean>(false)
    const [message, setMessage] = useState<string>('')
    const [errorMessage, setErrorMessage] = useState<string>('')

    const { id } = useParams()
    const navigate = useNavigate()
    const { fetchBicycle, createBicycle, updateBicycle } = useBicycles()
    const { uploadImages, deleteImages } = useImages()

    // Clear success message after 2 seconds
    useEffect(() => {
        if (!message) {
            return
        }

        const timer = setTimeout(() => {
            setMessage('')
        }, 2000)
        return () => clearTimeout(timer)
    }, [message])

    // Clear error message after 2 seconds
    useEffect(() => {
        if (!errorMessage) {
            return
        }

        const timer = setTimeout(() => {
            setErrorMessage('')
        }, 2000)
        return () => clearTimeout(timer)
    }, [errorMessage])

    // Fetch bicycle when id changes
    useEffect(() => {
        if (!id) {
            return
        }

        const fetchCycle = async () => {
            try {
                const bicycle: IBicycle = await fetchBicycle(id)
                setBicycle(bicycle)
                setNotFound(false)
            } catch (error: unknown) {
                if (error instanceof Error) {
                    if (error.message === 'Bicycle not found') {
                        setNotFound(true)
                    }
                    else {
                        setErrorMessage(error.message)
                    }
                }
                else {
                    setErrorMessage('Error fetching bicycle')
                }
            }
        }

        fetchCycle()
    }, [id])

    // Create a new bicycle or update an existing one
    const handleSave = async (bicycleToSave: IBicycle, newImages: File[], removedImageIds: string[]) => {
        if (!bicycleToSave.brand || !bicycleToSave.modelName || !bicycleToSave.bicycleType) {
            setErrorMessage('Bicycle must have a brand, model and type')
            return
        }
        try {
            // Upload new images and combine them with the kept existing images
            const uploadedImages: IImage[] = newImages.length > 0
                ? await uploadImages(newImages)
                : []
            const keptImages: IImage[] = (bicycleToSave.images ?? []).filter(
                (image) => !removedImageIds.includes(image._id)
            )
            const bicycleWithImages: IBicycle = {
                ...bicycleToSave,
                images: [...keptImages, ...uploadedImages]
            }

            if (!id) {
                const createdBicycle = await createBicycle(bicycleWithImages)
                setMessage('Bicycle created successfully')
                setTimeout(() => {
                    navigate(`/bicycles/${createdBicycle._id}`)
                }, 2000)
            }
            else {
                const updatedBicycle = await updateBicycle(bicycleWithImages)

                // Delete removed images from the backend only after the bicycle is saved
                if (removedImageIds.length > 0) {
                    await deleteImages(removedImageIds)
                }

                setMessage('Bicycle saved successfully')
                setTimeout(() => {
                    navigate(`/bicycles/${updatedBicycle._id}`)
                }, 2000)
            }
        } catch (error: unknown) {
            console.log(error)
            setErrorMessage(error instanceof Error
                ? error.message
                : 'Error creating or saving bicycle'
            )
        }
    }

    if (!id) {
        return (
            <BicycleForm
                message={message}
                errorMessage={errorMessage}
                handleSave={handleSave}
            />
        )
    }

    // Render message if bicycle not found
    if (notFound) {
        return (
            <div className='bicycle-form-page'>
                <Container>
                    <h2 className='bf-heading'>
                        Bicycle not found!
                    </h2>
                </Container>
            </div>
        )
    }

    return (
        <BicycleForm
            bicycle={bicycle}
            message={message}
            errorMessage={errorMessage}
            handleSave={handleSave}
        />
    )
}

export default BicycleFormPage
