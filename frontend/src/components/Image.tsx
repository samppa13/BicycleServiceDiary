import type React from 'react'
import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../hooks/useAuth'

interface ImageProps {
    name: string
    imgUrl: string
}

const Image: React.FC<ImageProps> = ({ name, imgUrl }) => {
    const [imgSrc, setImgSrc] = useState<string | null>('')
    const [errorMessage, setErrorMessage] = useState<string | null>(null)

    const imgRef = useRef<string | null>(null)
    const { accessToken } = useAuth()

    // Fetch image when name or imgUrl changes
    // Also clean up object URL when component unmounts
    useEffect(() => {
        if (!name || !imgUrl) {
            return
        }

        const fetchImage = async () => {
            try {
                const response: Response = await fetch(imgUrl, {
                    headers: {
                        Authorization: `Bearer ${accessToken}`
                    }
                })

                if (!response.ok) {
                    const data = await response.json()
                    setErrorMessage(data.error)
                    return
                }

                const blob = await response.blob()
                const url = URL.createObjectURL(blob)
                imgRef.current = url
                setImgSrc(url)
            } catch (error: unknown) {
                setErrorMessage(error instanceof Error
                    ? error.message
                    : 'Failed to fetch image'
                )
            }
        }
        fetchImage()

        return () => {
            if (imgRef.current) {
                URL.revokeObjectURL(imgRef.current)
            }
        }
    }, [name, imgUrl])

    if (errorMessage) {
        return (
            <p style={{ color: 'red' }}>
                {errorMessage}
            </p>
        )
    }

    return (
        <>
            {imgSrc ? (
                <img
                    src={imgSrc}
                    alt={name}
                    style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        display: 'block'
                    }}
                />
            ) : (
                <p>Loading...</p>
            )}
        </>
    )
}

export default Image
