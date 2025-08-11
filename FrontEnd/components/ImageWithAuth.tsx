"use client"

import { useState, useEffect, FC } from "react"

interface ImageWithAuthProps {
  imageName?: string
  className?: string
  alt?: string
  fallbackSrc?: string
}

const ImageWithAuth: FC<ImageWithAuthProps> = ({ 
  imageName, 
  className = "w-full h-full object-cover", 
  alt = "Image",
  fallbackSrc = "/placeholder.svg?height=300&width=400&text=Image"
}) => {
  const [imageSrc, setImageSrc] = useState<string>(fallbackSrc)
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)
  const [isClient, setIsClient] = useState(false)

  // Kiểm tra xem component đang chạy ở client-side
  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    // Chỉ chạy khi ở client-side
    if (!isClient) return

    if (!imageName) {
      setIsLoading(false)
      setHasError(true)
      return
    }

    // Kiểm tra window trước khi sử dụng document
    if (typeof window === 'undefined') {
      console.warn('Window is not available')
      setHasError(true)
      setIsLoading(false)
      return
    }

    const token = document.cookie
      .split("; ")
      .find((row) => row.startsWith("token="))
      ?.split("=")[1]

    if (!token) {
      console.warn('No token found for image authentication')
      setHasError(true)
      setIsLoading(false)
      return
    }

    // Thử nhiều endpoint khác nhau
    const endpoints = [
      `${process.env.NEXT_PUBLIC_API_URL}/images/hotels/${imageName}`,
    ]

    let isMounted = true
    let currentBlobUrl: string | null = null

    const tryLoadImage = async (endpointIndex: number = 0): Promise<void> => {
      if (endpointIndex >= endpoints.length) {
        if (isMounted) {
          console.error('All image endpoints failed')
          setHasError(true)
          setIsLoading(false)
        }
        return
      }

      try {
        const response = await fetch(endpoints[endpointIndex], {
          headers: {
            'Authorization': `Bearer ${token}`,
            'ngrok-skip-browser-warning': 'true'
          }
        })

        if (response.ok) {
          const blob = await response.blob()
          if (isMounted) {
            // Cleanup previous blob URL
            if (currentBlobUrl) {
              URL.revokeObjectURL(currentBlobUrl)
            }
            
            const url = URL.createObjectURL(blob)
            currentBlobUrl = url
            setImageSrc(url)
            setIsLoading(false)
            setHasError(false)
          }
        } else {
          console.warn(`Failed to load image from ${endpoints[endpointIndex]}: ${response.status}`)
          // Thử endpoint tiếp theo
          await tryLoadImage(endpointIndex + 1)
        }
      } catch (error) {
        console.error(`Error loading image from ${endpoints[endpointIndex]}:`, error)
        // Thử endpoint tiếp theo
        await tryLoadImage(endpointIndex + 1)
      }
    }

    tryLoadImage()

    // Cleanup function
    return () => {
      isMounted = false
      if (currentBlobUrl) {
        URL.revokeObjectURL(currentBlobUrl)
      }
    }
  }, [imageName, isClient])

  // Hiển thị loading hoặc fallback khi chưa ở client-side
  if (!isClient) {
    return (
      <div className={`${className} bg-gray-200 animate-pulse flex items-center justify-center`}>
        <div className="text-gray-400 text-sm">Đang tải...</div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className={`${className} bg-gray-200 animate-pulse flex items-center justify-center`}>
        <div className="text-gray-400 text-sm">Đang tải...</div>
      </div>
    )
  }

  if (hasError || !imageName) {
    return (
      <img
        src={fallbackSrc}
        alt={alt}
        className={className}
        onError={(e) => {
          // Fallback nếu placeholder cũng lỗi
          const target = e.target as HTMLImageElement
          target.src = "/placeholder.svg?height=300&width=400&text=No+Image"
        }}
      />
    )
  }

  return (
    <img
      src={imageSrc}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => {
        setHasError(true)
        setImageSrc(fallbackSrc)
      }}
    />
  )
}

export default ImageWithAuth 