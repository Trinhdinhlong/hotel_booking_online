"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Users,
  Search,
  Star,
  Bed,
  Wifi,
  Car,
  Coffee,
  Dumbbell,
  Waves,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import ImageWithAuth from "@/components/ImageWithAuth"

interface RoomSearchProps {
  address: string
  checkIn: string
  checkOut: string
  guests: number
  onBack: () => void
}

interface Room {
  id: number
  name: string
  qualitypeople: number
  price: string
  active: boolean
  Hotel: {
    id: number
    name: string
    address: string
    ImageHotels: Array<{ name: string }>
    HotelUtilities: Array<{ name: string; type: string; icon?: string }>
  }
}

interface SearchResponse {
  status: number
  message: string
  data: Array<{
    id: number
    name: string
    address: string
    description: string
    start_checkin: string
    end_checkin: string
    start_checkout: string
    end_checkout: string
    link: string | null
    userid: number
    rateid: number | null
    active: boolean
    status: string
    create_at: string
    update_at: string
    Rooms: Array<{
      id: number
      hotelid: number
      name: string
      qualitypeople: number
      price: string
      active: boolean
      create_at: string
      update_at: string
    }>
    Utilities: Array<{
      id: number
      name: string
      type: string
    }>
    ImageHotels: Array<{
      id: number
      name: string
    }>
    average_rating: string
    total_reviews: number
    available_rooms: number
  }>
}

const utilityIcons: { [key: string]: any } = {
  wifi: Wifi,
  parking: Car,
  restaurant: Coffee,
  gym: Dumbbell,
  pool: Waves,
}

function formatPrice(price: string) {
  if (!price) return "Liên hệ để biết giá"
  return `${Number(price).toLocaleString()} đ`
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("vi-VN", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

function formatDateForAPI(dateString: string): string {
  const date = new Date(dateString)
  const day = String(date.getDate()).padStart(2, "0")
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const year = date.getFullYear()
  return `${day}-${month}-${year}`
}

export default function RoomSearch({ address, checkIn, checkOut, guests, onBack }: RoomSearchProps) {
  const router = useRouter()
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 12,
    pages: 1,
  })

  // Save search data to localStorage
  useEffect(() => {
    const searchData = {
      address,
      checkIn,
      checkOut,
      guests,
    }
    localStorage.setItem("hotelSearchData", JSON.stringify(searchData))
  }, [address, checkIn, checkOut, guests])

  // Fetch rooms when search criteria change
  useEffect(() => {
    setCurrentPage(1) // Reset to first page when search criteria change
    fetchRooms(1)
  }, [address, checkIn, checkOut, guests])

  // Fetch rooms when page changes
  useEffect(() => {
    if (currentPage > 1) {
      fetchRooms(currentPage)
    }
  }, [currentPage])

  const fetchRooms = async (page = 1) => {
    setLoading(true)
    setError(null)

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"
      const res = await fetch(`${baseUrl}/public/hotels/filter`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify({
          address: address || "",
          startDate: checkIn ? formatDateForAPI(checkIn) : undefined,
          endDate: checkOut ? formatDateForAPI(checkOut) : undefined,
          numGuests: guests,
          page: page,
          limit: 12,
        }),
      })

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }

      const data: SearchResponse = await res.json()

      if (data.status === 200) {
        // Chuyển đổi dữ liệu từ API thành định dạng phù hợp với component
        const formattedRooms = data.data.flatMap(hotel => 
          hotel.Rooms.map(room => ({
            id: room.id,
            name: room.name,
            qualitypeople: room.qualitypeople,
            price: room.price,
            active: room.active,
            Hotel: {
              id: hotel.id,
              name: hotel.name,
              address: hotel.address,
              ImageHotels: hotel.ImageHotels,
              HotelUtilities: hotel.Utilities
            }
          }))
        )
        setRooms(formattedRooms)
        setPagination({
          total: formattedRooms.length,
          page: page,
          limit: 12,
          pages: Math.ceil(formattedRooms.length / 12)
        })
      } else {
        setError(data.message || "Không tìm thấy phòng phù hợp")
      }
    } catch (err: any) {
      console.error("Error fetching rooms:", err)
      setError("Không thể tải danh sách phòng. Vui lòng thử lại.")
    } finally {
      setLoading(false)
    }
  }

  const handleRoomClick = (roomId: number) => {
    // Save booking data to localStorage before navigating
    const bookingData = {
      checkIn,
      checkOut,
      guests,
    }
    localStorage.setItem("bookingData", JSON.stringify(bookingData))
    router.push(`/hotels/room/${roomId}`)
  }

  const handlePageChange = (newPage: number) => {
    if (newPage !== currentPage && newPage >= 1 && newPage <= pagination.pages) {
      setCurrentPage(newPage)
      window.scrollTo({ top: 0, behavior: "smooth" })
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            className="flex items-center gap-2 text-gray-600 hover:bg-blue-50 hover:text-blue-700 transition group mb-6"
            onClick={onBack}
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            Quay lại trang chủ
          </Button>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Kết quả tìm kiếm
              </h1>
              <p className="text-gray-600 text-lg">Tìm thấy {pagination?.total || 0} phòng phù hợp</p>
            </div>
          </div>

          {/* Search Summary */}
          <Card className="mt-6 border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex flex-wrap items-center gap-6 text-sm text-gray-600">
                {address && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-blue-500" />
                    <span className="font-medium">{address}</span>
                  </div>
                )}
                {checkIn && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-emerald-500" />
                    <span>Nhận phòng: {formatDate(checkIn)}</span>
                  </div>
                )}
                {checkOut && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-red-500" />
                    <span>Trả phòng: {formatDate(checkOut)}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-purple-500" />
                  <span>{guests} khách</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Results */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <Card key={index} className="overflow-hidden border-0 shadow-lg bg-white/90 backdrop-blur-sm">
                <Skeleton className="h-64 w-full" />
                <CardContent className="p-6">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2 mb-4" />
                  <div className="flex justify-between items-center">
                    <Skeleton className="h-6 w-24" />
                    <Skeleton className="h-10 w-20" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : error ? (
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardContent className="p-16 text-center">
              <div className="space-y-6">
                <div className="w-24 h-24 bg-gradient-to-r from-red-100 to-pink-100 rounded-full flex items-center justify-center mx-auto">
                  <Search className="h-12 w-12 text-red-600" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold text-gray-900">Không tìm thấy phòng</h3>
                  <p className="text-gray-600 text-lg">{error}</p>
                </div>
                <Button
                  onClick={() => fetchRooms(currentPage)}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                >
                  <Search className="h-4 w-4 mr-2" />
                  Thử lại
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : rooms.length === 0 ? (
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardContent className="p-16 text-center">
              <div className="space-y-6">
                <div className="w-24 h-24 bg-gradient-to-r from-gray-100 to-blue-100 rounded-full flex items-center justify-center mx-auto">
                  <Bed className="h-12 w-12 text-gray-600" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold text-gray-900">Không có phòng phù hợp</h3>
                  <p className="text-gray-600 text-lg">Thử thay đổi tiêu chí tìm kiếm của bạn</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {rooms.map((room) => (
                <Card
                  key={room.id}
                  className="group overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-300 bg-white/90 backdrop-blur-sm hover:-translate-y-1 cursor-pointer"
                  onClick={() => handleRoomClick(room.id)}
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <ImageWithAuth
                      imageName={room.Hotel.ImageHotels?.[0]?.name}
                      alt={room.Hotel.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      fallbackSrc="/placeholder.svg?height=300&width=400&text=Hotel+Image"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <div className="absolute top-4 right-4">
                      <Badge className="bg-blue-100 text-blue-800 border-blue-200 font-medium">
                        {formatPrice(room.price)}
                      </Badge>
                    </div>
                    <div className="absolute bottom-4 left-4 right-4">
                      <h3 className="font-bold text-xl text-white mb-1 line-clamp-1">{room.Hotel.name}</h3>
                      <div className="flex items-center text-white/90 text-sm">
                        <MapPin className="h-4 w-4 mr-1 flex-shrink-0" />
                        <span className="line-clamp-1">{room.Hotel.address}</span>
                      </div>
                    </div>
                  </div>

                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Bed className="h-5 w-5 text-blue-600" />
                        <span className="font-semibold text-lg text-blue-600">{room.name}</span>
                      </div>
                      <div className="flex items-center gap-1 text-yellow-500">
                        <Star className="h-4 w-4 fill-yellow-500" />
                        <span className="font-semibold">4.5</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        <span>Tối đa {room.qualitypeople} người</span>
                      </div>
                      <span className="text-xs text-gray-500">/đêm</span>
                    </div>

                    {room.Hotel.HotelUtilities && room.Hotel.HotelUtilities.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {room.Hotel.HotelUtilities.slice(0, 3).map((utility) => {
                          const iconKey = typeof utility.icon === "string" ? utility.icon.toLowerCase() : undefined;
                          const IconComponent = (iconKey && utilityIcons[iconKey]) ? utilityIcons[iconKey] : Coffee;
                          return (
                            <div
                              key={utility.name}
                              className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded-full text-xs text-gray-600"
                            >
                              <IconComponent className="h-3 w-3" />
                              <span>{utility.name}</span>
                            </div>
                          )
                        })}
                        {room.Hotel.HotelUtilities.length > 3 && (
                          <div className="bg-gray-100 px-2 py-1 rounded-full text-xs text-gray-600">
                            +{room.Hotel.HotelUtilities.length - 3}
                          </div>
                        )}
                      </div>
                    )}

                    <Button className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl transition-all duration-200">
                      Xem chi tiết & Đặt phòng
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            {(pagination?.pages || 0) > 1 && (
              <Card className="mt-8 border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-600">
                      Hiển thị {(currentPage - 1) * (pagination?.limit || 12) + 1} -{" "}
                      {Math.min(currentPage * (pagination?.limit || 12), pagination?.total || 0)} trong tổng số{" "}
                      {pagination?.total || 0} phòng
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                        className="hover:bg-gray-50"
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Trước
                      </Button>

                      <div className="flex gap-1">
                        {Array.from({ length: Math.min(5, pagination?.pages || 1) }, (_, i) => {
                          let pageNum
                          if ((pagination?.pages || 1) <= 5) {
                            pageNum = i + 1
                          } else if (currentPage <= 3) {
                            pageNum = i + 1
                          } else if (currentPage >= (pagination?.pages || 1) - 2) {
                            pageNum = (pagination?.pages || 1) - 4 + i
                          } else {
                            pageNum = currentPage - 2 + i
                          }

                          return (
                            <Button
                              key={pageNum}
                              variant={currentPage === pageNum ? "default" : "outline"}
                              size="sm"
                              onClick={() => handlePageChange(pageNum)}
                              className={currentPage === pageNum ? "bg-blue-600 text-white" : "hover:bg-gray-50"}
                            >
                              {pageNum}
                            </Button>
                          )
                        })}
                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === (pagination?.pages || 1)}
                        className="hover:bg-gray-50"
                      >
                        Sau
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  )
}
