"use client"

import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MapPin, Users, Star } from "lucide-react"
import { useRouter } from "next/navigation"
import ImageWithAuth from "./ImageWithAuth"

type ImageHotel = {
  id: number
  name: string
  url: string
}

type Hotel = {
  id: number
  name: string
  address: string
  description: string
  start_checkin: string
  end_checkin: string
  start_checkout: string
  end_checkout: string
  link: string
  userid: number
  active: boolean
  status: string
  create_at: string
  update_at: string
  ImageHotels: ImageHotel[]
  average_rating: string
  total_reviews: number
}

type Room = {
  id: number
  hotelid: number
  name: string
  qualitypeople: number
  price: string
  active: boolean
  create_at: string
  update_at: string
  Hotel?: Hotel
}

type Props = {
  address?: string
  checkIn?: string
  checkOut?: string
  guests?: number
  onBookClick?: (hotelAddress: string) => void
}

export default function FeaturedRooms({ address, checkIn, checkOut, guests = 2, onBookClick }: Props) {
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const fetchRooms = async () => {
      setLoading(true)
      setError(null)
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"
        const searchAddress = address && address.trim() ? address : "TP.HCM"
        const url = `${baseUrl}/public/search/address?address=` + encodeURIComponent(searchAddress)

        const res = await fetch(url, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        })
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)

        const data = await res.json()
        if (data.status === 200 && data.data?.rooms) {
          // Lấy đúng 4 bản ghi đầu tiên
          const initialRooms = data.data.rooms.slice(0, 4)
          
          // Gọi API lấy thông tin chi tiết khách sạn cho từng phòng
          const roomsWithHotelDetails = await Promise.all(
            initialRooms.map(async (room: Room) => {
              try {
                const hotelRes = await fetch(`${baseUrl}/public/hotels/${room.hotelid}`, {
                  method: "GET",
                  headers: {
                    "Content-Type": "application/json",
                    "ngrok-skip-browser-warning": "true",
                  },
                })
                
                if (hotelRes.ok) {
                  const hotelData = await hotelRes.json()
                  if (hotelData.status === 200 && hotelData.data) {
                    return {
                      ...room,
                      Hotel: hotelData.data
                    }
                  }
                }
              } catch (err) {
                console.error(`Error fetching hotel details for hotel ${room.hotelid}:`, err)
              }
              
              // Trả về room gốc nếu không lấy được thông tin khách sạn
              return room
            })
          )
          
          setRooms(roomsWithHotelDetails)
        } else {
          throw new Error("Unexpected API response structure")
        }
      } catch (err: any) {
        setError(err.message || "Failed to fetch rooms")
        setRooms([])
      } finally {
        setLoading(false)
      }
    }

    fetchRooms()
  }, [address])

  const handleBookClick = (room: Room) => {
    if (onBookClick) {
      // Gọi callback để chuyển sang room search với địa chỉ khách sạn
      onBookClick(room.Hotel?.address || "")
    } else {
      // Fallback: navigate trực tiếp đến room detail
      router.push(`/hotels/room/${room.id}`)
    }
  }

  const handleRoomClick = (roomId: number) => {
    // Click vào card sẽ chuyển đến room detail
    router.push(`/hotels/room/${roomId}`)
  }

  return (
    <div className="mt-10">
      <div className="text-center mb-8">
        <h3 className="text-3xl font-bold text-gray-800 mb-2">
          Các phòng nổi bật tại {address && address.trim() ? address : "TP.HCM"}
        </h3>
        <p className="text-gray-600">Khám phá những phòng nghỉ chất lượng cao với giá cả hợp lý</p>
      </div>
      
      {error && (
        <div className="col-span-4 text-center py-8 px-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="text-red-600 font-medium">Lỗi: {error}</div>
          <Button 
            variant="outline" 
            className="mt-2 border-red-300 text-red-600 hover:bg-red-50"
            onClick={() => window.location.reload()}
          >
            Thử lại
          </Button>
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading ? (
          // Loading skeleton
          Array.from({ length: 4 }).map((_, index) => (
            <Card key={index} className="overflow-hidden h-full animate-pulse">
              <div className="h-48 bg-gray-200" />
              <CardContent className="p-5">
                <div className="h-4 bg-gray-200 rounded mb-2" />
                <div className="h-3 bg-gray-200 rounded mb-4" />
                <div className="h-3 bg-gray-200 rounded mb-2" />
                <div className="flex justify-between items-center mt-4">
                  <div className="h-4 bg-gray-200 rounded w-20" />
                  <div className="h-8 bg-gray-200 rounded w-16" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : rooms.length === 0 ? (
          <div className="col-span-4 text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <MapPin className="h-8 w-8 text-gray-400" />
            </div>
            <h4 className="text-lg font-medium text-gray-900 mb-2">Không có phòng nào</h4>
            <p className="text-gray-500">Chưa có phòng nào được đăng tại khu vực này</p>
          </div>
        ) : (
          rooms.map((room) => (
            <Card
              key={room.id}
              className="overflow-hidden h-full hover:shadow-xl transition-all duration-300 group cursor-pointer border-0 shadow-lg bg-white/90 backdrop-blur-sm hover:-translate-y-1"
              onClick={() => handleRoomClick(room.id)}
            >
              <div className="relative h-48 bg-gradient-to-br from-gray-100 to-gray-200">
                <ImageWithAuth
                  imageName={room.Hotel?.ImageHotels?.[0]?.name}
                  alt={room.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  fallbackSrc="/placeholder.svg?height=300&width=400&text=Room+Image"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                
                {/* Rating badge */}
                {room.Hotel?.average_rating && parseFloat(room.Hotel.average_rating) > 0 && (
                  <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm rounded-full px-3 py-1.5 flex items-center shadow-lg">
                    <Star className="h-4 w-4 text-yellow-400 fill-yellow-400 mr-1" />
                    <span className="text-sm font-bold text-gray-800">{parseFloat(room.Hotel.average_rating).toFixed(1)}</span>
                  </div>
                )}
                
                {/* Price badge */}
                <div className="absolute bottom-3 left-3 right-3">
                  <div className="bg-white/95 backdrop-blur-sm rounded-lg px-3 py-2 shadow-lg">
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-teal-600">
                        {room.price ? `${Number(room.price).toLocaleString()} đ` : "Liên hệ"}
                      </span>
                      <span className="text-xs text-gray-500">/đêm</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <CardContent className="p-5">
                <div className="space-y-3">
                  {/* Room name */}
                  <h4 className="text-lg font-bold text-gray-800 group-hover:text-teal-600 transition-colors line-clamp-1">
                    {room.name}
                  </h4>
                  
                  {/* Hotel name */}
                  <div className="text-sm text-gray-500 font-medium">
                    {room.Hotel?.name || "Unknown Hotel"}
                  </div>
                  
                  {/* Address */}
                  <div className="text-gray-600 flex items-start gap-1.5">
                    <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0 text-gray-400" />
                    <span className="text-sm line-clamp-2">{room.Hotel?.address || "Unknown Address"}</span>
                  </div>
                  
                  {/* Capacity */}
                  <div className="flex items-center gap-1.5 text-gray-600">
                    <Users className="h-4 w-4 text-gray-400" />
                    <span className="text-sm">Tối đa {room.qualitypeople} người</span>
                  </div>
                  
                  {/* Rating */}
                  {room.Hotel?.average_rating && parseFloat(room.Hotel.average_rating) > 0 && (
                    <div className="flex items-center gap-2">
                      <div className="flex items-center">
                        <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                        <span className="text-sm font-medium text-gray-700 ml-1">
                          {parseFloat(room.Hotel.average_rating).toFixed(1)}
                        </span>
                      </div>
                      <span className="text-xs text-gray-500">
                        ({room.Hotel.total_reviews || 0} đánh giá)
                      </span>
                    </div>
                  )}
                </div>
                
                {/* Action button */}
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <Button
                    size="sm"
                    className="w-full bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 text-white shadow-lg hover:shadow-xl transition-all duration-200"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleBookClick(room)
                    }}
                  >
                    Đặt ngay
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
