import '../styles/Maintenances.css'
import { useEffect, useMemo, useState } from 'react'
import { useMaintenances } from '../hooks/useMaintenance'
import type { IBicycle, IBicycleCost, IMaintenance } from '../types/types'
import BicycleCostSummary from '../components/BicycleCostSummary'
import MaintenanceCostSummary from '../components/MaintenanceCostSummary'
import MaintenanceFilter from '../components/MaintenanceFilter'
import MaintenanceList from '../components/MaintenanceList'
import { Alert, Container, Spinner } from 'react-bootstrap'

const MaintenancesPage = () => {
    const [message, setMessage] = useState<string>('')
    const [errorMessage, setErrorMessage] = useState<string>('')
    const [selectedBicycle, setSelectedBicycle] = useState('all')

    const { maintenances, loading, fetchMaintenances, deleteMaintenance } = useMaintenances()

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

    // Fetch all maintenances
    useEffect(() => {
        const fetchMaints = async () => {
            try {
                await fetchMaintenances()
            } catch (error: unknown) {
                if (error instanceof Error && error.name !== 'AbortError') {
                    setErrorMessage(error.message)
                }
            }
        }
        fetchMaints()
    }, [fetchMaintenances])

    // Get unique bicycles from maintenances
    const bicycles = useMemo(() => {
        const bicycleMap = new Map<string, IBicycle>()

        maintenances?.forEach((maintenance: IMaintenance) => {
            if (typeof maintenance.bicycle !== 'string') {
                bicycleMap.set(
                    maintenance.bicycle._id,
                    maintenance.bicycle
                )
            }
        })

        return Array.from(bicycleMap.values())
    }, [maintenances])

    // Filter maintenances by selected bicycle
    const filteredMaintenances = useMemo(() => {
        if (!maintenances) {
            return []
        }
        if (selectedBicycle === 'all') {
            return maintenances
        }

        return maintenances.filter((maintenance: IMaintenance) => {
            const bicycleId = typeof maintenance.bicycle === 'string'
                ? maintenance.bicycle
                : maintenance.bicycle._id

            return bicycleId === selectedBicycle
        })
    }, [maintenances, selectedBicycle])

    // Calculate total and average maintenance costs
    const totalCosts = useMemo(() => {
        return maintenances?.reduce(
            (total, maintenance) => total + (maintenance.cost ?? 0),
            0
        ) ?? 0
    }, [maintenances])

    const maintenanceCount = maintenances?.length ?? 0
    const averageCost = maintenanceCount > 0
        ? totalCosts / maintenanceCount
        : 0

    // Calculate maintenance costs for each bicycle
    const bicycleCosts = useMemo<IBicycleCost[]>(() => {
        const costs = new Map<string, IBicycleCost>()

        maintenances?.forEach((maintenance: IMaintenance) => {
            if (typeof maintenance.bicycle === 'string') {
                return
            }

            const bicycle = maintenance.bicycle
            const bicycleId = bicycle._id
            const current = costs.get(bicycleId) || {
                id: bicycleId,
                bicycle: `${bicycle.brand} ${bicycle.modelName}`,
                total: 0,
                count: 0
            }

            current.total += maintenance.cost ?? 0
            current.count += 1

            costs.set(bicycleId, current)
        })

        return Array.from(costs.values())
    }, [maintenances])

    // Delete a maintenance
    const handleDeleteMaint = async (index: string) => {
        try {
            const mess: string = await deleteMaintenance(index)
            setMessage(mess)
        } catch (error: unknown) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : 'Error deleting maintenance'
            )
        }
    }

    return (
        <div className='maintenances-page'>
            <Container>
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

                {/* Display loading state, empty state or maintenance summaries and list */}
                {loading ? (
                    <div className='d-flex align-items-center gap-2 mts-loading'>
                        <Spinner animation='border' size='sm' />
                        <span>Loading maintenances...</span>
                    </div>
                ) : !maintenances || maintenances.length === 0 ? (
                    <h2 className='mts-empty'>
                        You have not any maintenances.
                    </h2>
                ) : (
                    <>
                        <MaintenanceCostSummary
                            totalCosts={totalCosts}
                            maintenanceCount={maintenanceCount}
                            averageCost={averageCost}
                        />

                        <BicycleCostSummary
                            bicycleCosts={bicycleCosts}
                        />

                        <MaintenanceFilter
                            bicycles={bicycles}
                            selectedBicycle={selectedBicycle}
                            handleBicycleChange={setSelectedBicycle}
                        />

                        <MaintenanceList
                            maintenances={filteredMaintenances}
                            handleDeleteMaint={handleDeleteMaint}
                        />
                    </>
                )}
            </Container>
        </div>
    )
}

export default MaintenancesPage
