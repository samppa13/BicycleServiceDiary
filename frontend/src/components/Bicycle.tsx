import type React from 'react'
import type { IBicycle } from '../types/types'
import { useNavigate } from 'react-router-dom'
import ImageGrid from './ImageGrid'

interface BicycleProps {
    bicycle: IBicycle
    message: string
    errorMessage: string
    handleDelete: (id: string) => void
    handleDeleteMaint: (index: string) => void
}

const Bicycle: React.FC<BicycleProps> = ({ bicycle, message, errorMessage, handleDelete, handleDeleteMaint }) => {
    const navigate = useNavigate()

    // Render bicycle information
    return (
        <div>
            <h1>
                {bicycle.brand} {bicycle.modelName}
            </h1>
            <ImageGrid images={bicycle.images} />

            {/* Display bicycle details */}
            <table>
                <tbody>
                    <tr>
                        <th>Brand</th>
                        <td>
                            {bicycle.brand}
                        </td>
                    </tr>
                    <tr>
                        <th>Model</th>
                        <td>
                            {bicycle.modelName}
                        </td>
                    </tr>
                    <tr>
                        <th>Type</th>
                        <td>
                            {bicycle.bicycleType}
                        </td>
                    </tr>
                    <tr>
                        <th>Model year</th>
                        <td>
                            {bicycle.modelYear ?? '-'}
                        </td>
                    </tr>
                    <tr>
                        <th>Description</th>
                        <td>
                            {bicycle.description || '-'}
                        </td>
                    </tr>
                    <tr>
                        <th>Serial number</th>
                        <td>
                            {bicycle.serialNumber || '-'}
                        </td>
                    </tr>
                    <tr>
                        <th>Purchase date</th>
                        <td>
                            {
                                bicycle.purchaseDate
                                    ? new Date(bicycle.purchaseDate).toLocaleDateString()
                                    : '-'
                            }
                        </td>
                    </tr>
                    <tr>
                        <th>Purchase price</th>
                        <td>
                            {
                                bicycle.purchasePrice != null
                                    ? `${bicycle.purchasePrice} €`
                                    : '-'
                            }
                        </td>
                    </tr>
                    <tr>
                        <th>Color</th>
                        <td>
                            {bicycle.color || '-'}
                        </td>
                    </tr>
                    <tr>
                        <th>Frame size</th>
                        <td>
                            {bicycle.frameSize || '-'}
                        </td>
                    </tr>
                    <tr>
                        <th>Wheel size</th>
                        <td>
                            {bicycle.wheelSize || '-'}
                        </td>
                    </tr>
                    <tr>
                        <th>Created</th>
                        <td>
                            {
                                bicycle.createdAt
                                    ? new Date(bicycle.createdAt).toLocaleString()
                                    : '-'
                            }
                        </td>
                    </tr>
                    <tr>
                        <th>Last updated</th>
                        <td>
                            {
                                bicycle.updatedAt
                                    ? new Date(bicycle.updatedAt).toLocaleString()
                                    : '-'
                            }
                        </td>
                    </tr>
                </tbody>
            </table>

            {/* Navigation and bicycle action buttons */}
            <div>
                <button onClick={() => navigate('/')}>
                    Back to home
                </button>
                <button onClick={() => navigate(`/bicycles/${bicycle._id}/edit`)}>
                    Edit bicycle
                </button>
                <button onClick={() => handleDelete(bicycle._id)}>
                    Delete bicycle
                </button>
                <button onClick={() => navigate(`/bicycles/${bicycle._id}/maintenances/new`)}>
                    Create a new maintenance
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

            {/* Display maintenance history */}
            <div>
                <h3>Maintenances</h3>
                {bicycle.maintenances && bicycle.maintenances.length > 0
                ? (
                    <ul>
                        {bicycle.maintenances.map((maintenance) => (
                            <li key={maintenance._id}>
                                <h1>{maintenance.title}</h1>
                                <p>
                                    Date: {new Date(maintenance.maintenanceDate).toLocaleDateString()}
                                </p>
                                <p>
                                    Mileage: {maintenance.mileage} km
                                </p>
                                <p>
                                    Cost: {maintenance.cost} €
                                </p>
                                <button onClick={() =>
                                    navigate(`/bicycles/${bicycle._id}/maintenances/${maintenance._id}`)
                                }>
                                    View
                                </button>
                                <button onClick={() =>
                                    navigate(`/bicycles/${bicycle._id}/maintenances/${maintenance._id}/edit`)
                                }>
                                    Edit
                                </button>
                                <button onClick={() =>
                                    handleDeleteMaint(maintenance._id)
                                }>
                                    Delete
                                </button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p>No maintenance history available</p>
                )}
            </div>
        </div>
    )
}

export default Bicycle
