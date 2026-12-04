import '../styles/Bicycle.css'
import type React from 'react'
import type { IBicycle } from '../types/types'
import { useNavigate } from 'react-router-dom'
import ImageGrid from './ImageGrid'
import { Alert, Button, Card, Container, Table } from 'react-bootstrap'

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
        <div className='bicycle-page'>
            <Container>
                <h1 className='bp-title'>
                    {bicycle.brand} {bicycle.modelName}
                </h1>
                <div className='bp-gallery'>
                    <ImageGrid images={bicycle.images} />
                </div>

                {/* Display bicycle details */}
                <div className='bp-panel'>
                    <Table responsive className='bp-table'>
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
                    </Table>
                </div>

                {/* Navigation and bicycle action buttons */}
                <div className='bp-actions'>
                    <Button className='bp-btn-primary' onClick={() => navigate('/')}>
                        Back to home
                    </Button>
                    <Button className='bp-btn-primary' onClick={() => navigate(`/bicycles/${bicycle._id}/edit`)}>
                        Edit bicycle
                    </Button>
                    <Button className='bp-btn-danger' onClick={() => handleDelete(bicycle._id)}>
                        Delete bicycle
                    </Button>
                    <Button className='bp-btn-primary' onClick={() => navigate(`/bicycles/${bicycle._id}/maintenances/new`)}>
                        Create a new maintenance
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

                {/* Display maintenance history */}
                <div>
                    <h2 className='bp-section-title'>Maintenances</h2>
                    {bicycle.maintenances && bicycle.maintenances.length > 0
                    ? (
                        <div className='bp-maintenance-list'>
                            {bicycle.maintenances.map((maintenance) => (
                                <Card key={maintenance._id} className='bp-maintenance'>
                                    <Card.Body>
                                        <Card.Title as='h3' className='bp-maintenance-title'>
                                            {maintenance.title}
                                        </Card.Title>
                                        <div className='bp-maintenance-meta'>
                                            <span>
                                                Date: {new Date(maintenance.maintenanceDate).toLocaleDateString()}
                                            </span>
                                            <span>
                                                Mileage: {maintenance.mileage} km
                                            </span>
                                            <span>
                                                Cost: {maintenance.cost} €
                                            </span>
                                        </div>
                                        <div className='bp-maintenance-actions'>
                                            <Button
                                                className='bp-btn-primary'
                                                onClick={() =>
                                                    navigate(`/bicycles/${bicycle._id}/maintenances/${maintenance._id}`)
                                                }
                                            >
                                                View
                                            </Button>
                                            <Button
                                                className='bp-btn-primary'
                                                onClick={() =>
                                                    navigate(`/bicycles/${bicycle._id}/maintenances/${maintenance._id}/edit`)
                                                }
                                            >
                                                Edit
                                            </Button>
                                            <Button
                                                className='bp-btn-danger'
                                                onClick={() =>
                                                    handleDeleteMaint(maintenance._id)
                                                }
                                            >
                                                Delete
                                            </Button>
                                        </div>
                                    </Card.Body>
                                </Card>
                            ))}
                        </div>
                    ) : (
                        <p className='bp-muted'>No maintenance history available</p>
                    )}
                </div>
            </Container>
        </div>
    )
}

export default Bicycle
