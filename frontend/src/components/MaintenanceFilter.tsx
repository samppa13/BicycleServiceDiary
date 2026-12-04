import type React from 'react'
import type { IBicycle } from '../types/types'
import { Form } from 'react-bootstrap'

interface MaintenanceFilterProps {
    bicycles: IBicycle[]
    selectedBicycle: string
    handleBicycleChange: (bicycleId: string) => void
}

const MaintenanceFilter: React.FC<MaintenanceFilterProps> = ({ bicycles, selectedBicycle, handleBicycleChange }) => {
    return (
        <Form.Group className='mts-filter' controlId='bicycleFilter'>
            {/* Filter maintenance records by bicycle */}
            <Form.Label>
                Filter by bicycle:
            </Form.Label>
            <Form.Select
                value={selectedBicycle}
                onChange={(event) => handleBicycleChange(event.target.value)}
            >
                <option value='all'>All bicycles</option>
                {bicycles.map((bicycle) => (
                    <option
                        key={bicycle._id}
                        value={bicycle._id}
                    >
                        {bicycle.brand} {bicycle.modelName}
                    </option>
                ))}
            </Form.Select>
        </Form.Group>
    )
}

export default MaintenanceFilter
