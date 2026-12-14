import { API_BASE } from '../config'
import '../styles/ImageGrid.css'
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
            <p className='ig-empty'>No images available</p>
        )
    }

    // Select thumbnail and keep it visible inside the scrollable row
    const handleSelect = (event: React.MouseEvent<HTMLButtonElement>, index: number) => {
        setActiveIndex(index)
        event.currentTarget.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
            inline: 'nearest'
        })
    }

    // Render main image and image gallery
    return (
        <div className='ig'>
            {/* Main image */}
            <div className='ig-main'>
                <Image
                    name={images[activeIndex].name}
                    imgUrl={`${API_BASE}/api/images/${images[activeIndex]._id}/file`}
                />
            </div>

            {/* Gallery thumbnails: one row, scrolls horizontally (swipe, scrollbar, shift + wheel) */}
            <div className='ig-thumbs' role='list'>
                {images.map((image, index) => (
                    <button
                        key={image._id}
                        type='button'
                        role='listitem'
                        className={`ig-thumb${activeIndex === index ? ' ig-thumb-active' : ''}`}
                        onClick={(event) => handleSelect(event, index)}
                        aria-label={`Show image ${index + 1} of ${images.length}`}
                        aria-current={activeIndex === index}
                    >
                        <Image
                            name={image.name}
                            imgUrl={`${API_BASE}/api/images/${image._id}/file`}
                        />
                    </button>
                ))}
            </div>
        </div>
    )
}

export default ImageGrid
