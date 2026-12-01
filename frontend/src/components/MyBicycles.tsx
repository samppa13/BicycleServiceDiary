import React, { useEffect, useState } from 'react'
import { useBicycles } from '../hooks/useBicycles'
import { useNavigate } from 'react-router-dom'
import Image from './Image'

const MyBicycles = () => {
    const [message, setMessage] = useState<string>('')
    const [errorMessage, setErrorMessage] = useState<string>('')
    const [activeIndicies, setActiveIndicies] = useState<Record<string, number>>({})

    const { bicycles, loading, fetchBicycles } = useBicycles()
    const navigate = useNavigate()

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

    // Fetch owned bicycles when component mounts
    useEffect(() => {
        const fetchCycles = async () => {
            try {
                await fetchBicycles()
            } catch (error: unknown) {
                if (error instanceof Error && error.name !== 'AbortError') {
                    setErrorMessage(error.message)
                }
            }
        }
        fetchCycles()
    }, [fetchBicycles])

    const getIndex = (id: string) => {
        return activeIndicies[id] ?? 0
    }

    // Handle bicycle image navigation
    const handleIndex = (event: React.MouseEvent, id: string, delta: number) => {
        event.stopPropagation()
        setActiveIndicies((prevIndex) => ({
            ...prevIndex,
            [id]: (prevIndex[id] ?? 0) + delta
        }))
    }

    return (
        <div>
            {/* Bicycle creation */}
            <button
                onClick={() => navigate(`/bicycles/new`)}
            >
                Create a new bicycle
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

            {/* Bicycles cards or empty state */}
            {loading ? (
                <p>Loading bicycles...</p>
            ) : !bicycles || bicycles?.length === 0 ? (
                <h2>
                    You have not any bicycles.
                </h2>
            ) : (
                <>
                    {
                        bicycles?.map((bicycle) => (
                            <div
                                key={bicycle._id}
                                onClick={() => navigate(`/bicycles/${bicycle._id}`)}
                            >
                                <h2>
                                    {bicycle.brand} {bicycle.modelName}
                                </h2>
                                <h4>
                                    {bicycle.bicycleType}
                                </h4>

                                {/* Bicycle image gallery */}
                                {bicycle.images && bicycle.images.length > 0
                                ? (
                                    <>
                                        <div style={{
                                            height: '250px',
                                            overflow: 'hidden'
                                        }}>
                                            <Image
                                                name={bicycle.images[getIndex(bicycle._id)].name}
                                                imgUrl={`http://localhost:1234/api/images/${bicycle.images[getIndex(bicycle._id)]._id}/file`}
                                            />
                                        </div>
                                        {bicycle.images.length > 1
                                        && (
                                            <div>
                                                <button
                                                    onClick={(event) => handleIndex(event, bicycle._id, -1)}
                                                    disabled={getIndex(bicycle._id) === 0}
                                                >
                                                    Prev
                                                </button>
                                                <button
                                                    onClick={(event) => handleIndex(event, bicycle._id, 1)}
                                                    disabled={getIndex(bicycle._id) === bicycle.images.length - 1}
                                                >
                                                    Next
                                                </button>
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <p>No images available</p>
                                )}

                                {/* Latest maintenance history */}
                                <div>
                                    <h3>Latest maintenances</h3>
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
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p>No maintenance history available</p>
                                    )}
                                </div>
                            </div>
                        ))
                    }
                </>
            )}
        </div>
    )
}

export default MyBicycles
