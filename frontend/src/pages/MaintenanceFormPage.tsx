import '../styles/MaintenanceForm.css'
import { useEffect, useState } from 'react'
import type { IImage, IMaintenance } from '../types/types'
import { useNavigate, useParams } from 'react-router-dom'
import { useMaintenances } from '../hooks/useMaintenance'
import MaintenanceForm from '../components/MaintenanceForm'
import { useImages } from '../hooks/useImages'
import { Container } from 'react-bootstrap'

const MaintenanceFormPage = () => {
    const [maintenance, setMaintenance] = useState<IMaintenance | undefined>(undefined)
    const [notFound, setNotFound] = useState<boolean>(false)
    const [message, setMessage] = useState<string>('')
    const [errorMessage, setErrorMessage] = useState<string>('')

    const { id, bicycleId } = useParams()
    const navigate = useNavigate()
    const { fetchMaintenance, createMaintenance, updateMaintenance } = useMaintenances()
    const { uploadImages, deleteImages } = useImages()

    const maintenanceBicycleId = typeof maintenance?.bicycle === 'string'
        ? maintenance.bicycle
        : maintenance?.bicycle?._id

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

    // Fetch maintenance when editing an existing record
    useEffect(() => {
        if (!id) {
            return
        }

        const fetchMaint = async () => {
            try {
                const maint: IMaintenance = await fetchMaintenance(id)
                setMaintenance(maint)
                setNotFound(false)
            } catch (error: unknown) {
                if (error instanceof Error) {
                    if (error.message === 'Maintenance not found') {
                        setNotFound(true)
                    }
                    else {
                        setErrorMessage(error.message)
                    }
                }
                else {
                    setErrorMessage('Error fetching maintenance')
                }
            }
        }

        fetchMaint()
    }, [id])

    // Validate and save maintenance
    const handleSave = async (maint: IMaintenance, newImages: File[], removeImageIds: string[]) => {
        if (
            !maint.title
            || !maint.maintenanceDate
            || maint.mileage === undefined
            || maint.mileage < 0
            || !Number.isFinite(maint.mileage)
            || maint.cost === undefined
            || maint.cost < 0
            || !Number.isFinite(maint.cost)
        ) {
            setErrorMessage('Maintenance must have a title, date, mileage and cost')
            return
        }

        try {
            // Upload new images and combine them with the kept existing images
            const uploadedImages: IImage[] = newImages.length > 0
                ? await uploadImages(newImages)
                : []
            const keptImages: IImage[] = (maint.images ?? []).filter(
                (image) => !removeImageIds.includes(image._id)
            )
            const maintenanceWithImages: IMaintenance = {
                ...maint,
                images: [...keptImages, ...uploadedImages]
            }

            if (!id) {
                const createdMaintenance = await createMaintenance(maintenanceWithImages)
                setMessage('Maintenance created successfully')
                setTimeout(() => {
                    navigate(`/bicycles/${createdMaintenance.bicycle}/maintenances/${createdMaintenance._id}`)
                }, 2000)
            }
            else {
                const updatedMaintenance = await updateMaintenance(maintenanceWithImages)
                setMessage('Maintenance saved successfully')

                // Delete removed images from the backend only after the maintenance is saved
                if (removeImageIds.length > 0) {
                    await deleteImages(removeImageIds)
                }

                setTimeout(() => {
                    navigate(`/bicycles/${updatedMaintenance.bicycle}/maintenances/${updatedMaintenance._id}`)
                }, 2000)
            }
        } catch (error: unknown) {
            setErrorMessage(error instanceof Error
                ? error.message
                : 'Error creating or saving maintenance'
            )
        }
    }

    // Render form for creating a new maintenance
    if (!id) {
        return (
            <MaintenanceForm
                message={message}
                errorMessage={errorMessage}
                bicycleId={bicycleId ?? maintenanceBicycleId ?? ''}
                handleSave={handleSave}
            />
        )
    }

    // Render not found message
    if (notFound) {
        return (
            <div className='maintenance-form-page'>
                <Container>
                    <h2 className='mf-heading'>
                        Maintenance not found!
                    </h2>
                </Container>
            </div>
        )
    }

    // Render form for editing an existing maintenance
    return (
        <MaintenanceForm
            maintenance={maintenance}
            message={message}
            errorMessage={errorMessage}
            bicycleId={bicycleId ?? maintenanceBicycleId ?? ''}
            handleSave={handleSave}
        />
    )
}

export default MaintenanceFormPage
