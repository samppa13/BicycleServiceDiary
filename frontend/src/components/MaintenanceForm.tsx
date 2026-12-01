import type React from 'react'
import type { IMaintenance } from '../types/types'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

interface MaintenanceFormProps {
    maintenance?: IMaintenance
    message: string
    errorMessage: string
    bicycleId: string
    handleSave: (maintenance: IMaintenance) => void
}

const MaintenanceForm: React.FC<MaintenanceFormProps> = ({ maintenance, message, errorMessage, bicycleId, handleSave}) => {
    const [formData, setFormData] = useState<Partial<IMaintenance>>(maintenance ?? {})

    const navigate = useNavigate()

    // Update form data when maintenance changes
    useEffect(() => {
        setFormData(maintenance ?? {})
    }, [maintenance])

    const id = maintenance?._id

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

            })}>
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
