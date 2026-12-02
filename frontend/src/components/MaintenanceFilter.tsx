import type React from "react"
import type { IBicycle } from "../types/types"

interface MaintenanceFilterProps {
    bicycles: IBicycle[]
    selectedBicycle: string
    handleBicycleChange: (bicycleId: string) => void
}

const MaintenanceFilter: React.FC<MaintenanceFilterProps> = ({ bicycles, selectedBicycle, handleBicycleChange }) => {
    return (
        <div>
            {/* Filter maintenance records by bicycle */}
            <label htmlFor="bicycleFilter">
                Filter by bicycle:
            </label>
            <select
                id="bicycleFilter"
                value={selectedBicycle}
                onChange={(event) => handleBicycleChange(event.target.value)}
            >
                <option value="all">All bicycles</option>
                {bicycles.map((bicycle) => (
                    <option
                        key={bicycle._id}
                        value={bicycle._id}
                    >
                        {bicycle.brand} {bicycle.modelName}
                    </option>
                ))}
            </select>
        </div>
    )
}

export default MaintenanceFilter
