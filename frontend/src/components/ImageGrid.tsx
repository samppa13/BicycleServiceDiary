import type React from 'react'
import type { IImage } from '../types/types'
import { useState } from 'react'
import Image from './Image'

interface ImageGridProps {
    images?: IImage[]
}

const ImageGrid: React.FC<ImageGridProps> = ({ images = [] }) => {
    const [activeIndex, setActiveIndex] = useState<number>(0)

    // Render message if there are no images
    if (images.length === 0) {
        return (
            <p>No images available</p>
        )
    }

    // Render main image and image gallery
    return (
        <div>
            {/* Main image */}
            <div style={{
                height: '400px',
                overflow: 'hidden'
            }}>
                <Image
                    name={images[activeIndex].name}
                    imgUrl={`http://localhost:1234/api/images/${images[activeIndex]._id}/file`}
                />
            </div>

            {/* Gallery thumbnails */}
            <div style={{
                display: 'flex',
                gap: '8px',
                marginTop: '10px',
                flexWrap: 'wrap'
            }}>
                {images.map((image, index) => (
                    <button
                        key={image._id}
                        onClick={() => setActiveIndex(index)}
                        style={{
                            width: '100px',
                            height: '75px',
                            padding: 0,
                            overflow: 'hidden',
                            border: activeIndex === index
                                ? '2px solid blue'
                                : '2px solid transparent',
                            cursor: 'pointer',
                            background: 'none'
                        }}
                    >
                        <Image
                            name={image.name}
                            imgUrl={`http://localhost:1234/api/images/${image._id}/file`}
                        />
                    </button>
                ))}
            </div>
        </div>
    )
}

export default ImageGrid
