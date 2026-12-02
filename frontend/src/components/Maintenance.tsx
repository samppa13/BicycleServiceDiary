import type React from 'react'
import type { IMaintenance } from '../types/types'
import { useNavigate } from 'react-router-dom'
import ImageGrid from './ImageGrid'

interface MaintenanceProps {
    maintenance: IMaintenance
    message: string
    errorMessage: string
    handleDelete: (id: string) => void
}

const Maintenance: React.FC<MaintenanceProps> = ({ maintenance, message, errorMessage, handleDelete }) => {
    const navigate = useNavigate()

    const bicycleId = typeof maintenance.bicycle === 'string'
        ? maintenance.bicycle
        : maintenance.bicycle._id

    return (
        <div>
            <h1>
                {maintenance.title}
            </h1>
            <ImageGrid images={maintenance.images} />

            {/* Display maintenance details */}
            <table>
                <tbody>
                    <tr>
                        <th>Title</th>
                        <td>
                            {maintenance.title}
                        </td>
                    </tr>
                    {typeof maintenance.bicycle === 'object'
                    && (
                        <tr>
                            <th>Bicycle</th>
                            <td>
                                {maintenance.bicycle.brand} {maintenance.bicycle.modelName}
                            </td>
                        </tr>
                    )}
                    <tr>
                        <th>Date</th>
                        <td>
                            {new Date(maintenance.maintenanceDate).toLocaleDateString()}
                        </td>
                    </tr>
                    <tr>
                        <th>Mileage</th>
                        <td>
                            {maintenance.mileage} km
                        </td>
                    </tr>
                    <tr>
                        <th>Cost</th>
                        <td>
                            {maintenance.cost} €
                        </td>
                    </tr>
                    <tr>
                        <th>Description</th>
                        <td>
                            {maintenance.description || '-'}
                        </td>
                    </tr>
                    <tr>
                        <th>Created</th>
                        <td>
                            {
                                maintenance.createdAt
                                    ? new Date(maintenance.createdAt).toLocaleString()
                                    : '-'
                            }
                        </td>
                    </tr>
                    <tr>
                        <th>Last updated</th>
                        <td>
                            {
                                maintenance.updatedAt
                                    ? new Date(maintenance.updatedAt).toLocaleString()
                                    : '-'
                            }
                        </td>
                    </tr>
                </tbody>
            </table>

            {/* Navigation and maintenance action buttons */}
            <div>
                <button onClick={() => navigate(`/bicycles/${bicycleId}`)}>
                    Back to bicycle page
                </button>
                <button onClick={() => navigate(`/bicycles/${bicycleId}/maintenances/${maintenance._id}/edit`)}>
                    Edit
                </button>
                <button onClick={() => handleDelete(maintenance._id)}>
                    Delete
                </button>
            </div>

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

export default Maintenance
