"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Calendar,
  MapPin,
  Users,
  Trash2,
  Eye,
  Hotel,
  ChevronLeft,
  Clock,
  CreditCard,
  AlertTriangle,
  Loader2,
  CheckCircle,
  XCircle,
  RefreshCw,
  Search,
  Filter,
  Star,
  Phone,
  CalendarDays,
  Bed,
  ArrowRight,
  Download,
  Share2,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import HeaderUser from "@/components/header-user"
import ImageWithAuth from "@/components/ImageWithAuth"

interface Booking {
  id: number
  hotelName: string
  roomName: string
  roomId: number
  location: string
  checkIn: string
  checkOut: string
  guests: number
  totalPrice: number
  status: "confirmed" | "pending" | "cancelled" | "completed"
  bookingDate: string
  image: string
  imageName?: string
}

interface ApiResponse {
  status: number
  data: {
    bookings: any[]
    pagination?: {
      pages: number
      total: number
    }
  }
  message?: string
}

export default function BookingHistoryPage() {
  const { toast } = useToast()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState("upcoming")
  const [showCancelDialog, setShowCancelDialog] = useState(false)
  const [bookingToCancel, setBookingToCancel] = useState<Booking | null>(null)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(false)
  const [page, setPage] = useState(1)
  const [limit] = useState(10)
  const [totalPages, setTotalPages] = useState(1)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")

  const fetchBookings = async () => {
    setLoading(true)
    setError(null)
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1]

      if (!token) {
        setError("Vui lòng đăng nhập để xem lịch sử đặt phòng")
        return
      }

      const url = `${process.env.NEXT_PUBLIC_API_URL}/user/bookings?page=${page}&limit=${limit}`
      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
      })

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }

      const data: ApiResponse = await res.json()

      if (data.status === 200) {        
        // Lấy thông tin khách sạn cho từng booking
        const bookingsWithHotelInfo = await Promise.all(
          data.data.bookings.map(async (b: any) => {
            let hotelInfo = null
            let imageName = undefined
            
            // Gọi API lấy thông tin khách sạn - lấy từ Room.hotelid
            if (b.Room?.hotelid) {
              try {
                const hotelUrl = `${process.env.NEXT_PUBLIC_API_URL}/public/hotels/${b.Room.hotelid}`
                
                const hotelRes = await fetch(hotelUrl)
                
                if (hotelRes.ok) {
                  const hotelData = await hotelRes.json()                  
                  if (hotelData.status === 200 && hotelData.data) {
                    hotelInfo = hotelData.data                    
                    // Lấy ảnh đầu tiên từ khách sạn
                    if (hotelInfo.ImageHotels && hotelInfo.ImageHotels.length > 0) {
                      imageName = hotelInfo.ImageHotels[0].name
                    } else {
                    }
                  }
                } else {
                  console.error("Hotel API failed:", hotelRes.status, hotelRes.statusText)
                }
              } catch (err) {
                console.error("Error fetching hotel info:", err)
              }
            } else {
            }
                    
            return {
              id: b.id,
              hotelName: hotelInfo?.name || b.Room?.Hotel?.name || "Khách sạn",
              roomName: b.Room?.name || "Phòng",
              roomId: b.Room?.id || 0,
              location: hotelInfo?.address || b.Room?.Hotel?.address || "Địa chỉ không xác định",
              checkIn: b.start_date,
              checkOut: b.end_date,
              guests: b.roomquanlity || b.guests || 1,
              totalPrice: Number(b.total_price) || 0,
              status: b.status as Booking["status"],
              bookingDate: b.create_at,
              image: imageName
                ? `${process.env.NEXT_PUBLIC_API_URL}/images/hotels/${imageName}`
                : "/placeholder.svg?height=200&width=300&text=Hotel+Image",
              imageName: imageName || undefined,
            }
          })
        )
        setBookings(bookingsWithHotelInfo)
        setTotalPages(data.data.pagination?.pages || 1)
      } else {
        setBookings([])
        setError(data.message || "Không thể tải danh sách đặt phòng")
      }
    } catch (err) {
      console.error("Error fetching bookings:", err)
      setBookings([])
      setError("Không thể tải danh sách đặt phòng. Vui lòng thử lại.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBookings()
  }, [page, limit])

  const getStatusConfig = (status: string) => {
    const configs = {
      confirmed: {
        label: "Đã xác nhận",
        variant: "default" as const,
        icon: CheckCircle,
        color: "bg-emerald-100 text-emerald-800 border-emerald-200",
        dotColor: "bg-emerald-500",
      },
      pending: {
        label: "Chờ xác nhận",
        variant: "secondary" as const,
        icon: Clock,
        color: "bg-amber-100 text-amber-800 border-amber-200",
        dotColor: "bg-amber-500",
      },
      cancelled: {
        label: "Đã hủy",
        variant: "destructive" as const,
        icon: XCircle,
        color: "bg-red-100 text-red-800 border-red-200",
        dotColor: "bg-red-500",
      },
      completed: {
        label: "Hoàn thành",
        variant: "outline" as const,
        icon: CheckCircle,
        color: "bg-blue-100 text-blue-800 border-blue-200",
        dotColor: "bg-blue-500",
      },
    }
    return configs[status as keyof typeof configs] || configs.pending
  }

  const getStatusBadge = (status: string) => {
    const config = getStatusConfig(status)
    const IconComponent = config.icon

    return (
      <Badge className={`${config.color} border font-medium px-3 py-1.5 flex items-center gap-1.5`}>
        <div className={`w-2 h-2 rounded-full ${config.dotColor}`}></div>
        <IconComponent className="h-3 w-3" />
        {config.label}
      </Badge>
    )
  }

  const filterBookings = (type: string) => {
    const now = new Date()
    let filtered = []

    switch (type) {
      case "upcoming":
        filtered = bookings.filter(
          (b) => (b.status === "pending" || b.status === "confirmed") && new Date(b.checkOut) >= now,
        )
        break
      case "past":
        filtered = bookings.filter(
          (b) =>
            b.status === "completed" ||
            ((b.status === "pending" || b.status === "confirmed") && new Date(b.checkOut) < now),
        )
        break
      case "cancelled":
        filtered = bookings.filter((b) => b.status === "cancelled")
        break
      default:
        filtered = bookings
    }

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (booking) =>
          booking.hotelName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          booking.roomName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          booking.location.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    return filtered
  }

  const handleCancelBooking = (booking: Booking) => {
    setBookingToCancel(booking)
    setShowCancelDialog(true)
  }

  const confirmCancelBooking = async () => {
    if (!bookingToCancel) return

    setCancelling(true)
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1]

      if (!token) {
        toast({
          title: "Lỗi xác thực",
          description: "Vui lòng đăng nhập lại",
          variant: "destructive",
        })
        return
      }

      const res = await fetch(`http://localhost:3000/api/user/bookings/${bookingToCancel.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      const data = await res.json()

      if (res.ok && data.status === 200) {
        toast({
          title: "Hủy đặt phòng thành công",
          description: "Đặt phòng đã được hủy. Tiền sẽ được hoàn lại trong 3-5 ngày làm việc.",
        })

        setBookings((prev) =>
          prev.map((b) => (b.id === bookingToCancel.id ? { ...b, status: "cancelled" as const } : b)),
        )

        setShowCancelDialog(false)
        setBookingToCancel(null)
      } else {
        throw new Error(data.message || "Không thể hủy đặt phòng")
      }
    } catch (err) {
      console.error("Error cancelling booking:", err)
      toast({
        title: "Lỗi hủy đặt phòng",
        description: err instanceof Error ? err.message : "Không thể hủy đặt phòng. Vui lòng thử lại.",
        variant: "destructive",
      })
    } finally {
      setCancelling(false)
    }
  }

  const handleViewRoom = (roomId: number) => {
    router.push(`/hotels/room/${roomId}`)
  }

  const calculateNights = (checkIn: string, checkOut: string) => {
    const start = new Date(checkIn)
    const end = new Date(checkOut)
    const diffTime = Math.abs(end.getTime() - start.getTime())
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("vi-VN", {
      weekday: "short",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <HeaderUser />
        <main className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center py-20">
            <div className="text-center space-y-4">
              <div className="relative">
                <Loader2 className="h-12 w-12 animate-spin mx-auto text-blue-600" />
                <div className="absolute inset-0 h-12 w-12 bg-blue-600 rounded-full animate-ping opacity-20"></div>
              </div>
              <div className="space-y-2">
                <p className="text-xl font-semibold text-gray-900">Đang tải lịch sử đặt phòng</p>
                <p className="text-gray-600">Vui lòng đợi trong giây lát...</p>
              </div>
            </div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <HeaderUser />

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header Section */}
        <div className="mb-8">
          <Link
            href="/user/dashboard"
            className="inline-flex items-center text-gray-600 hover:text-blue-600 mb-6 transition-colors group"
          >
            <ChevronLeft className="mr-2 h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Quay lại Dashboard
          </Link>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl shadow-lg">
                  <Hotel className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    Lịch sử đặt phòng
                  </h1>
                  <p className="text-gray-600 text-lg">Quản lý và theo dõi các đặt phòng của bạn</p>
                </div>
              </div>
              <div className="flex items-center gap-6 text-sm text-gray-500 mt-4">
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4" />
                  <span>{bookings.length} đặt phòng</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  <span>{filterBookings("upcoming").length} sắp tới</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  <span>{filterBookings("past").length} đã qua</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <Alert className="mb-8 border-red-200 bg-red-50 shadow-lg">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <AlertDescription className="text-red-700 flex items-center justify-between">
              <span>{error}</span>
              <Button variant="outline" size="sm" onClick={fetchBookings} className="ml-4">
                <RefreshCw className="h-3 w-3 mr-1" />
                Thử lại
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Search and Filter */}
        <Card className="mb-8 border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  placeholder="Tìm kiếm theo tên khách sạn, phòng hoặc địa điểm..."
                  className="pl-12 h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500/20"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button variant="outline" className="h-12 px-6">
                <Filter className="h-4 w-4 mr-2" />
                Bộ lọc
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Booking Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8 bg-white/80 backdrop-blur-sm border-0 shadow-lg h-14">
            <TabsTrigger
              value="upcoming"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-500 data-[state=active]:to-teal-600 data-[state=active]:text-white data-[state=active]:shadow-lg h-12 text-base font-medium"
            >
              <Clock className="h-4 w-4 mr-2" />
              Sắp tới ({filterBookings("upcoming").length})
            </TabsTrigger>
            <TabsTrigger
              value="past"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg h-12 text-base font-medium"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Đã qua ({filterBookings("past").length})
            </TabsTrigger>
            <TabsTrigger
              value="cancelled"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-500 data-[state=active]:to-pink-600 data-[state=active]:text-white data-[state=active]:shadow-lg h-12 text-base font-medium"
            >
              <XCircle className="h-4 w-4 mr-2" />
              Đã hủy ({filterBookings("cancelled").length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="space-y-6">
            {filterBookings("upcoming").map((booking) => (
              <Card
                key={booking.id}
                className="overflow-hidden hover:shadow-2xl transition-all duration-300 border-0 shadow-lg bg-white/90 backdrop-blur-sm hover:-translate-y-1"
              >
                <div className="flex flex-col lg:flex-row">
                  <div className="lg:w-80 relative overflow-hidden">
                    <ImageWithAuth
                      imageName={booking.imageName}
                      alt={booking.hotelName}
                      className="w-full h-64 lg:h-full object-cover hover:scale-110 transition-transform duration-500"
                      fallbackSrc="/placeholder.svg?height=300&width=400&text=Hotel+Image"
                    />
                   
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <div className="absolute top-4 left-4">{getStatusBadge(booking.status)}</div>
                    <div className="absolute bottom-4 left-4 right-4">
                      <div className="flex items-center gap-2 text-white/90">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-medium">4.8 (124 đánh giá)</span>
                      </div>
                    </div>
                  </div>

                  <CardContent className="p-6 lg:flex-1 flex flex-col justify-between">
                    <div className="space-y-4">
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="font-bold text-2xl text-gray-900 mb-2">{booking.hotelName}</h3>
                          <div className="flex items-center gap-2 mb-3">
                            <Bed className="h-5 w-5 text-emerald-600" />
                            <span className="text-lg font-semibold text-emerald-600">{booking.roomName}</span>
                          </div>
                          <div className="flex items-center text-gray-600 mb-4">
                            <MapPin className="h-5 w-5 mr-2 flex-shrink-0 text-gray-400" />
                            <span className="line-clamp-2">{booking.location}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 p-4 rounded-xl border border-emerald-200">
                            <p className="text-2xl font-bold text-emerald-600">
                              {booking.totalPrice.toLocaleString()}₫
                            </p>
                            <p className="text-sm text-gray-600 mt-1">
                              {calculateNights(booking.checkIn, booking.checkOut)} đêm
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border border-gray-200">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-emerald-100 rounded-lg">
                            <Calendar className="h-5 w-5 text-emerald-600" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">Nhận phòng</p>
                            <p className="text-sm text-gray-600">{formatDate(booking.checkIn)}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-red-100 rounded-lg">
                            <Calendar className="h-5 w-5 text-red-600" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">Trả phòng</p>
                            <p className="text-sm text-gray-600">{formatDate(booking.checkOut)}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-100 rounded-lg">
                            <Users className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">Số khách</p>
                            <p className="text-sm text-gray-600">{booking.guests} người</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-200">
                      <Button
                        onClick={() => handleViewRoom(booking.roomId)}
                        className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
                      >
                        <Eye className="h-4 w-4" />
                        Xem chi tiết
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" className="flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        Liên hệ
                      </Button>
                      {(booking.status === "pending" || booking.status === "confirmed") && (
                        <Button
                          variant="outline"
                          onClick={() => handleCancelBooking(booking)}
                          className="flex items-center gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                        >
                          <Trash2 className="h-4 w-4" />
                          Hủy đặt phòng
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </div>
              </Card>
            ))}

            {filterBookings("upcoming").length === 0 && (
              <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                <CardContent className="p-16 text-center">
                  <div className="space-y-6">
                    <div className="w-24 h-24 bg-gradient-to-r from-emerald-100 to-teal-100 rounded-full flex items-center justify-center mx-auto">
                      <Calendar className="h-12 w-12 text-emerald-600" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold text-gray-900">Không có đặt phòng sắp tới</h3>
                      <p className="text-gray-600 text-lg">Bạn chưa có đặt phòng nào sắp tới</p>
                    </div>
                    <Link href="/">
                      <Button className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 px-8 py-3 text-lg">
                        <Hotel className="h-5 w-5 mr-2" />
                        Khám phá khách sạn
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="past" className="space-y-6">
            {filterBookings("past").map((booking) => (
              <Card
                key={booking.id}
                className="overflow-hidden hover:shadow-xl transition-all duration-300 border-0 shadow-lg bg-white/90 backdrop-blur-sm"
              >
                <div className="flex flex-col lg:flex-row">
                  <div className="lg:w-80 relative overflow-hidden">
                    <ImageWithAuth
                      imageName={booking.imageName}
                      alt={booking.hotelName}
                      className="w-full h-64 lg:h-full object-cover"
                      fallbackSrc="/placeholder.svg?height=300&width=400&text=Hotel+Image"
                    />
                   
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                    <div className="absolute top-4 left-4">{getStatusBadge(booking.status)}</div>
                  </div>

                  <CardContent className="p-6 lg:flex-1">
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-4">
                      <div className="flex-1">
                        <h3 className="font-bold text-xl text-gray-900 mb-2">{booking.hotelName}</h3>
                        <div className="flex items-center gap-2 mb-3">
                          <Bed className="h-4 w-4 text-blue-600" />
                          <span className="text-lg font-medium text-blue-600">{booking.roomName}</span>
                        </div>
                        <div className="flex items-center text-gray-600 mb-3">
                          <MapPin className="h-4 w-4 mr-2" />
                          <span>{booking.location}</span>
                        </div>
                        <div className="flex items-center text-sm text-gray-500">
                          <Clock className="h-4 w-4 mr-2" />
                          <span>
                            Đã ở: {formatDate(booking.checkIn)} - {formatDate(booking.checkOut)}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-200">
                          <p className="text-xl font-bold text-blue-600">{booking.totalPrice.toLocaleString()}₫</p>
                          <p className="text-sm text-gray-600 mt-1">
                            {calculateNights(booking.checkIn, booking.checkOut)} đêm
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200">
                      <Button
                        onClick={() => handleViewRoom(booking.roomId)}
                        variant="outline"
                        className="flex items-center gap-2 hover:bg-blue-50 hover:border-blue-300"
                      >
                        <Eye className="h-4 w-4" />
                        Xem phòng
                      </Button>
                      <Button
                        variant="outline"
                        className="flex items-center gap-2 hover:bg-emerald-50 hover:border-emerald-300"
                      >
                        <RefreshCw className="h-4 w-4" />
                        Đặt lại
                      </Button>
                      <Button
                        variant="outline"
                        className="flex items-center gap-2 hover:bg-yellow-50 hover:border-yellow-300"
                      >
                        <Star className="h-4 w-4" />
                        Đánh giá
                      </Button>
                    </div>
                  </CardContent>
                </div>
              </Card>
            ))}

            {filterBookings("past").length === 0 && (
              <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                <CardContent className="p-16 text-center">
                  <div className="space-y-6">
                    <div className="w-24 h-24 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto">
                      <CheckCircle className="h-12 w-12 text-blue-600" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold text-gray-900">Chưa có lịch sử đặt phòng</h3>
                      <p className="text-gray-600 text-lg">Bạn chưa có đặt phòng nào đã hoàn thành</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="cancelled" className="space-y-6">
            {filterBookings("cancelled").map((booking) => (
              <Card key={booking.id} className="overflow-hidden border-0 shadow-lg bg-white/70 backdrop-blur-sm">
                <div className="flex flex-col lg:flex-row">
                  <div className="lg:w-80 relative overflow-hidden">
                    <ImageWithAuth
                      imageName={booking.imageName}
                      alt={booking.hotelName}
                      className="w-full h-64 lg:h-full object-cover"
                      fallbackSrc="/placeholder.svg?height=300&width=400&text=Hotel+Image"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <div className="absolute top-4 left-4">{getStatusBadge(booking.status)}</div>
                  </div>

                  <CardContent className="p-6 lg:flex-1">
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-4">
                      <div className="flex-1">
                        <h3 className="font-bold text-xl text-gray-800 mb-2">{booking.hotelName}</h3>
                        <div className="flex items-center gap-2 mb-3">
                          <Bed className="h-4 w-4 text-gray-600" />
                          <span className="text-lg text-gray-600">{booking.roomName}</span>
                        </div>
                        <div className="flex items-center text-gray-600 mb-3">
                          <MapPin className="h-4 w-4 mr-2" />
                          <span>{booking.location}</span>
                        </div>
                        <div className="flex items-center text-sm text-gray-500">
                          <XCircle className="h-4 w-4 mr-2" />
                          <span>Đã hủy vào {formatDate(booking.bookingDate)}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="bg-gradient-to-r from-gray-50 to-red-50 p-4 rounded-xl border border-gray-200">
                          <p className="text-xl font-bold text-gray-400 line-through">
                            {booking.totalPrice.toLocaleString()}₫
                          </p>
                          <div className="flex items-center gap-1 mt-2">
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            <p className="text-sm text-green-600 font-medium">Đã hoàn tiền</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200">
                      <Button
                        onClick={() => handleViewRoom(booking.roomId)}
                        variant="outline"
                        className="flex items-center gap-2"
                      >
                        <Eye className="h-4 w-4" />
                        Xem phòng
                      </Button>
                      <Button
                        variant="outline"
                        className="flex items-center gap-2 hover:bg-emerald-50 hover:border-emerald-300"
                      >
                        <RefreshCw className="h-4 w-4" />
                        Đặt lại
                      </Button>
                    </div>
                  </CardContent>
                </div>
              </Card>
            ))}

            {filterBookings("cancelled").length === 0 && (
              <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                <CardContent className="p-16 text-center">
                  <div className="space-y-6">
                    <div className="w-24 h-24 bg-gradient-to-r from-red-100 to-pink-100 rounded-full flex items-center justify-center mx-auto">
                      <XCircle className="h-12 w-12 text-red-600" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold text-gray-900">Không có đặt phòng bị hủy</h3>
                      <p className="text-gray-600 text-lg">Bạn chưa hủy đặt phòng nào</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>

        {/* Pagination */}
        {totalPages > 1 && (
          <Card className="mt-8 border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  Hiển thị {(page - 1) * limit + 1} - {Math.min(page * limit, bookings.length)} trong tổng số{" "}
                  {bookings.length} đặt phòng
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                    className="hover:bg-gray-50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Trang trước
                  </Button>
                  <div className="flex gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum = i + 1
                      if (totalPages > 5) {
                        if (page <= 3) {
                          pageNum = i + 1
                        } else if (page >= totalPages - 2) {
                          pageNum = totalPages - 4 + i
                        } else {
                          pageNum = page - 2 + i
                        }
                      }
                      return (
                        <Button
                          key={pageNum}
                          variant={page === pageNum ? "default" : "outline"}
                          size="sm"
                          onClick={() => setPage(pageNum)}
                          className={page === pageNum ? "bg-blue-600 text-white" : "hover:bg-gray-50"}
                        >
                          {pageNum}
                        </Button>
                      )
                    })}
                  </div>
                  <Button
                    variant="outline"
                    disabled={page === totalPages}
                    onClick={() => setPage(page + 1)}
                    className="hover:bg-gray-50"
                  >
                    Trang sau
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </main>

      {/* Cancel Booking Dialog */}
      <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-red-600 text-xl">
              <div className="p-2 bg-red-100 rounded-full">
                <AlertTriangle className="h-6 w-6" />
              </div>
              Xác nhận hủy đặt phòng
            </DialogTitle>
            <DialogDescription className="text-gray-600 text-base">
              Bạn có chắc chắn muốn hủy đặt phòng này không? Hành động này không thể hoàn tác.
            </DialogDescription>
          </DialogHeader>
          {bookingToCancel && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-gray-50 to-blue-50 p-6 rounded-xl border border-gray-200">
                <div className="flex items-start gap-4">
                  <ImageWithAuth
                    imageName={bookingToCancel.imageName}
                    alt={bookingToCancel.hotelName}
                    className="w-16 h-16 rounded-lg object-cover"
                    fallbackSrc="/placeholder.svg?height=80&width=80&text=Hotel"
                  />
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-900 mb-1">{bookingToCancel.hotelName}</h4>
                    <p className="text-gray-600 mb-2">{bookingToCancel.roomName}</p>
                    <p className="text-sm text-gray-500 mb-3">
                      {formatDate(bookingToCancel.checkIn)} - {formatDate(bookingToCancel.checkOut)}
                    </p>
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-green-600" />
                      <span className="text-sm text-green-600 font-semibold">
                        Hoàn tiền: {bookingToCancel.totalPrice.toLocaleString()}₫
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <Alert className="border-amber-200 bg-amber-50">
                <AlertTriangle className="h-5 w-5 text-amber-600" />
                <AlertDescription className="text-amber-800">
                  <strong>Lưu ý:</strong> Tiền sẽ được hoàn lại vào tài khoản của bạn trong vòng 3-5 ngày làm việc. Phí
                  hủy có thể được áp dụng tùy theo chính sách của khách sạn.
                </AlertDescription>
              </Alert>

              <div className="flex gap-3">
                <Button
                  variant="destructive"
                  onClick={confirmCancelBooking}
                  disabled={cancelling}
                  className="flex-1 h-12"
                >
                  {cancelling ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Đang hủy...
                    </>
                  ) : (
                    <>
                      <Trash2 className="mr-2 h-4 w-4" />
                      Xác nhận hủy
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowCancelDialog(false)}
                  disabled={cancelling}
                  className="flex-1 h-12"
                >
                  Giữ đặt phòng
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
