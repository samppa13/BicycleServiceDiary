import { useNavigate } from 'react-router-dom'
import formatCurrency from '../utils/formatCurrency'
import type React from 'react'
import type { IMaintenance } from '../types/types'
import { Button, Card } from 'react-bootstrap'

interface MaintenanceItemProps {
    maintenance: IMaintenance
    handleDeleteMaint: (id: string) => void
}

const MaintenanceItem: React.FC<MaintenanceItemProps> = ({ maintenance, handleDeleteMaint }) => {
    const navigate = useNavigate()

    const bicycleId = typeof maintenance.bicycle === 'string'
            ? maintenance.bicycle
            : maintenance.bicycle._id

    return (
        <Card className='mts-card'>
            <Card.Body>
                {/* Display maintenance details */}
                <Card.Title as='h3' className='mts-card-title'>{maintenance.title}</Card.Title>

                <div className='mts-meta'>
                    {typeof maintenance.bicycle !== 'string'
                    && (
                        <span>
                            Bicycle: {maintenance.bicycle.brand}{' '}
                            {maintenance.bicycle.modelName}
                        </span>
                    )}
                    <span>
                        Date: {new Date(maintenance.maintenanceDate).toLocaleDateString()}
                    </span>
                    <span>
                        Mileage: {maintenance.mileage != null
                            ? `${maintenance.mileage} km`
                            : 'Not provided'
                        }
                    </span>
                    <span>
                        Cost: {maintenance.cost != null
                            ? formatCurrency(maintenance.cost)
                            : 'Not provided'
                        }
                    </span>
                </div>

                {/* Navigation and deletion actions */}
                <div className='mts-actions'>
                    <Button
                        className='mts-btn-primary'
                        onClick={() =>
                            navigate(`/bicycles/${bicycleId}/maintenances/${maintenance._id}`)
                        }
                    >
                        View
                    </Button>
                    <Button
                        className='mts-btn-primary'
                        onClick={() =>
                            navigate(`/bicycles/${bicycleId}/maintenances/${maintenance._id}/edit`)
                        }
                    >
                        Edit
                    </Button>
                    <Button
                        className='mts-btn-danger'
                        onClick={() =>
                            handleDeleteMaint(maintenance._id)
                        }
                    >
                        Delete
                    </Button>
                </div>
            </Card.Body>
        </Card>
    )
}

export default MaintenanceItem
