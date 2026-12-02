import '../styles/MyBicycles.css'
import React, { useEffect, useState } from 'react'
import { useBicycles } from '../hooks/useBicycles'
import { useNavigate } from 'react-router-dom'
import Image from './Image'
import { Alert, Button, Card, Container, Spinner } from 'react-bootstrap'
import 'bootstrap/dist/css/bootstrap.min.css'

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
        <div className='my-bicycles'>
            <Container>
                {/* Bicycle creation */}
                <div className='mb-toolbar'>
                    <Button
                        className='mb-btn-primary'
                        onClick={() => navigate(`/bicycles/new`)}
                    >
                        Create a new bicycle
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

                {/* Bicycles cards or empty state */}
                {loading ? (
                    <div className='d-flex align-items-center gap-2 mb-loading'>
                        <Spinner animation='border' size='sm' />
                        <span>Loading bicycles...</span>
                    </div>
                ) : !bicycles || bicycles?.length === 0 ? (
                    <h2 className='mb-empty'>
                        You have not any bicycles.
                    </h2>
                ) : (
                    // Masonry: 1 column on mobile, 2 on tablets, 3 on large screens
                    <div className='mb-masonry'>
                        {bicycles?.map((bicycle) => (
                            <div key={bicycle._id} className='mb-masonry-item'>
                                <Card
                                    className='mb-card'
                                    onClick={() => navigate(`/bicycles/${bicycle._id}`)}
                                >
                                    <Card.Body>
                                        <Card.Title as='h2' className='mb-title'>
                                            {bicycle.brand} {bicycle.modelName}
                                        </Card.Title>
                                        <Card.Subtitle as='h3' className='mb-subtitle'>
                                            {bicycle.bicycleType}
                                        </Card.Subtitle>

                                        {/* Bicycle image gallery */}
                                        {bicycle.images && bicycle.images.length > 0
                                        ? (
                                            <>
                                                <div className='mb-image-frame'>
                                                    <Image
                                                        name={bicycle.images[getIndex(bicycle._id)].name}
                                                        imgUrl={`http://localhost:1234/api/images/${bicycle.images[getIndex(bicycle._id)]._id}/file`}
                                                    />
                                                </div>
                                                {bicycle.images.length > 1
                                                && (
                                                    <div className='mb-gallery-controls'>
                                                        <Button
                                                            className='mb-btn-secondary'
                                                            onClick={(event) => handleIndex(event, bicycle._id, -1)}
                                                            disabled={getIndex(bicycle._id) === 0}
                                                        >
                                                            Prev
                                                        </Button>
                                                        <span className='mb-gallery-counter'>
                                                            {getIndex(bicycle._id) + 1} / {bicycle.images.length}
                                                        </span>
                                                        <Button
                                                            className='mb-btn-secondary'
                                                            onClick={(event) => handleIndex(event, bicycle._id, 1)}
                                                            disabled={getIndex(bicycle._id) === bicycle.images.length - 1}
                                                        >
                                                            Next
                                                        </Button>
                                                    </div>
                                                )}
                                            </>
                                        ) : (
                                            <p className='mb-no-images'>No images available</p>
                                        )}

                                        {/* Latest maintenance history */}
                                        <div>
                                            <h4 className='mb-section-title'>Latest maintenances</h4>
                                            {bicycle.maintenances && bicycle.maintenances.length > 0
                                            ? (
                                                <div>
                                                    {bicycle.maintenances.map((maintenance) => (
                                                        <div key={maintenance._id} className='mb-maintenance'>
                                                            <h5 className='mb-maintenance-title'>
                                                                {maintenance.title}
                                                            </h5>
                                                            <p className='mb-maintenance-meta'>
                                                                <span>
                                                                    Date: {new Date(maintenance.maintenanceDate).toLocaleDateString()}
                                                                </span>
                                                                <span>Mileage: {maintenance.mileage} km</span>
                                                                <span>Cost: {maintenance.cost} €</span>
                                                            </p>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className='mb-muted'>No maintenance history available</p>
                                            )}
                                        </div>
                                    </Card.Body>
                                </Card>
                            </div>
                        ))}
                    </div>
                )}
            </Container>
        </div>
    )
}

export default MyBicycles
