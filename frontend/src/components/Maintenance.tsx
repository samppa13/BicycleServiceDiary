import '../styles/Maintenance.css'
import type React from 'react'
import type { IMaintenance } from '../types/types'
import { useNavigate } from 'react-router-dom'
import ImageGrid from './ImageGrid'
import { Alert, Button, Container, Table } from 'react-bootstrap'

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
        <div className='maintenance-page'>
            <Container>
                <h1 className='mp-title'>
                    {maintenance.title}
                </h1>
                <div className='mp-gallery'>
                    <ImageGrid images={maintenance.images} />
                </div>

                {/* Display maintenance details */}
                <div className='mp-panel'>
                    <Table responsive className='mp-table'>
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
                    </Table>
                </div>

                {/* Navigation and maintenance action buttons */}
                <div className='mp-actions'>
                    <Button className='mp-btn-primary mp-btn-back' onClick={() => navigate(`/bicycles/${bicycleId}`)}>
                        Back to bicycle page
                    </Button>
                    <Button className='mp-btn-primary' onClick={() => navigate(`/bicycles/${bicycleId}/maintenances/${maintenance._id}/edit`)}>
                        Edit
                    </Button>
                    <Button className='mp-btn-danger' onClick={() => handleDelete(maintenance._id)}>
                        Delete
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

export default Maintenance
