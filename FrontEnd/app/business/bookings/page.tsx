"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import {
  Building2,
  Calendar,
  Check,
  HotelIcon,
  UserIcon,
  Loader2,
  CheckCircle,
  Clock,
  XCircle,
  Phone,
  Mail,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Filter,
  Sparkles,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import HeaderBusiness from "@/components/header-business"
import FooterBusiness from "@/components/footer_business"

// Updated Types to match API response
interface HotelType {
  id: number
  name: string
  address: string
}

interface Room {
  id: number
  hotelid: number
  name: string
  qualitypeople: number
  price: string
  active: boolean
  create_at: string
  update_at: string
  Hotel?: {
    name: string
    address: string
  }
}

interface Customer {
  fullname: string
  phonenumber: string
}

interface UserType {
  username: string
  email: string
  Customer?: Customer
}

interface Booking {
  id: number
  userid: number
  roomid: number
  roomquanlity: number
  total_price: string
  start_date: string
  end_date: string
  status: "pending" | "confirmed" | "cancelled" | "completed"
  create_at: string
  update_at: string
  Room?: Room
  User?: UserType
}

interface ApiResponse {
  status: number
  message: string
  data: {
    bookings: Booking[]
    pagination: {
      total: number
      page: number
      limit: number
      pages: number
    }
  }
}

export default function BusinessBookingsPage() {
  const { toast } = useToast()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([])
  const [hotels, setHotels] = useState<HotelType[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedHotel, setSelectedHotel] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [updatingStatus, setUpdatingStatus] = useState(false)

  // Pagination - 5 bản ghi
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 5,
    total: 0,
    pages: 1,
  })

  // Status update dialog
  const [showStatusDialog, setShowStatusDialog] = useState(false)
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [newStatus, setNewStatus] = useState<string>("")

  // Helper functions
  const getToken = () => {
    return document.cookie
      .split("; ")
      .find((row) => row.startsWith("token="))
      ?.split("=")[1]
  }

  useEffect(() => {
    fetchHotels()
  }, [])

  useEffect(() => {
    if (selectedHotel !== "all") {
      fetchBookings()
    } else {
      setBookings([])
      setFilteredBookings([])
    }
  }, [selectedHotel, pagination.page])

  // Xử lý filter - chỉ theo status
  useEffect(() => {
    let filtered = bookings

    // Filter by status only
    if (selectedStatus !== "all") {
      filtered = filtered.filter((b) => b.status === selectedStatus)
    }

    setFilteredBookings(filtered)
  }, [bookings, selectedStatus])

  const fetchHotels = async () => {
    try {
      const token = getToken()
      if (!token) throw new Error("Vui lòng đăng nhập lại")

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/hotels?page=1&limit=100`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
      })

      const data = await res.json()
      if (data.status === 200) {
        setHotels(data.data.hotels || [])
      }
    } catch (error: any) {
      console.error("Error fetching hotels:", error)
      toast({
        title: "Lỗi",
        description: "Không thể tải danh sách khách sạn",
        variant: "destructive",
      })
    }
  }

  const fetchBookings = async () => {
    if (selectedHotel === "all") {
      setBookings([])
      return
    }

    setLoading(true)
    try {
      const token = getToken()
      if (!token) throw new Error("Vui lòng đăng nhập lại")

      const url = `${process.env.NEXT_PUBLIC_API_URL}/business/hotels/${selectedHotel}/bookings?page=${pagination.page}&limit=${pagination.limit}`

      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
      })

      const data: ApiResponse = await res.json()

      if (data.status === 200) {
        setBookings(data.data.bookings || [])
        setPagination(data.data.pagination)
      } else {
        throw new Error(data.message || "Không thể tải danh sách đặt phòng")
      }
    } catch (error: any) {
      console.error("Error fetching bookings:", error)
      toast({
        title: "Lỗi",
        description: error.message || "Không thể tải danh sách đặt phòng",
        variant: "destructive",
      })
      setBookings([])
    } finally {
      setLoading(false)
    }
  }

  const updateBookingStatus = async (bookingId: number, status: string) => {
    setUpdatingStatus(true)
    try {
      const token = getToken()
      if (!token) throw new Error("Vui lòng đăng nhập lại")

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/bookings/${bookingId}/status`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify({ status }),
      })

      const data = await res.json()

      if (data.status === 200) {
        toast({
          title: "Thành công",
          description: "Cập nhật trạng thái đặt phòng thành công",
        })
        fetchBookings() // Refresh bookings
        setShowStatusDialog(false)
        setSelectedBooking(null)
      } else {
        throw new Error(data.message || "Cập nhật trạng thái thất bại")
      }
    } catch (error: any) {
      toast({
        title: "Lỗi",
        description: error.message || "Không thể cập nhật trạng thái",
        variant: "destructive",
      })
    } finally {
      setUpdatingStatus(false)
    }
  }

  const getStatusConfig = (status: string) => {
    const configs = {
      pending: {
        label: "Chờ xác nhận",
        icon: Clock,
        bgColor: "bg-gradient-to-r from-amber-50 to-orange-50",
        textColor: "text-amber-700",
        borderColor: "border-amber-200",
        dotColor: "bg-amber-400",
      },
      confirmed: {
        label: "Đã xác nhận",
        icon: CheckCircle,
        bgColor: "bg-gradient-to-r from-emerald-50 to-green-50",
        textColor: "text-emerald-700",
        borderColor: "border-emerald-200",
        dotColor: "bg-emerald-400",
      },
      cancelled: {
        label: "Đã hủy",
        icon: XCircle,
        bgColor: "bg-gradient-to-r from-red-50 to-rose-50",
        textColor: "text-red-700",
        borderColor: "border-red-200",
        dotColor: "bg-red-400",
      },
      completed: {
        label: "Hoàn thành",
        icon: CheckCircle,
        bgColor: "bg-gradient-to-r from-blue-50 to-indigo-50",
        textColor: "text-blue-700",
        borderColor: "border-blue-200",
        dotColor: "bg-blue-400",
      },
    }
    return configs[status as keyof typeof configs] || configs.pending
  }

  const getStatusBadge = (status: string) => {
    const config = getStatusConfig(status)
    const IconComponent = config.icon

    return (
      <div
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium border ${config.bgColor} ${config.textColor} ${config.borderColor}`}
      >
        <div className={`w-2 h-2 rounded-full ${config.dotColor}`}></div>
        <IconComponent className="h-3.5 w-3.5" />
        {config.label}
      </div>
    )
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
  }

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const formatPrice = (price: string) => {
    return `${Number(price).toLocaleString()} ₫`
  }

  const calculateNights = (checkIn: string, checkOut: string) => {
    const start = new Date(checkIn)
    const end = new Date(checkOut)
    const diffTime = Math.abs(end.getTime() - start.getTime())
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  }

  const handleStatusUpdate = (booking: Booking, status: string) => {
    setSelectedBooking(booking)
    setNewStatus(status)
    setShowStatusDialog(true)
  }

  const handlePageChange = (newPage: number) => {
    setPagination((prev) => ({ ...prev, page: newPage }))
  }

  // Get customer display name
  const getCustomerName = (user: UserType) => {
    return user.Customer?.fullname || user.username || "Khách hàng"
  }

  // Get customer phone
  const getCustomerPhone = (user: UserType) => {
    return user.Customer?.phonenumber || "Chưa cập nhật"
  }

  // Get stats
  const getStats = () => {
    const total = filteredBookings.length
    const pending = filteredBookings.filter((b) => b.status === "pending").length
    const confirmed = filteredBookings.filter((b) => b.status === "confirmed").length
    const completed = filteredBookings.filter((b) => b.status === "completed").length
    const cancelled = filteredBookings.filter((b) => b.status === "cancelled").length

    return { total, pending, confirmed, completed, cancelled }
  }

  const stats = getStats()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50">
      <HeaderBusiness />

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Modern Header */}
        <div className="mb-8">
          <div className="relative overflow-hidden bg-white rounded-3xl shadow-xl border border-gray-100">
            <div className="absolute inset-0 bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 opacity-90"></div>
            <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=60 height=60 viewBox=0 0 60 60 xmlns=http://www.w3.org/2000/svg%3E%3Cg fill=none fillRule=evenodd%3E%3Cg fill=%23ffffff fillOpacity=0.1%3E%3Ccircle cx=30 cy=30 r=2/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-20"></div>
            <div className="relative p-8 lg:p-12">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                <div className="text-white">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
                      <Calendar className="h-8 w-8 text-white" />
                    </div>
                    <div>
                      <h1 className="text-4xl lg:text-5xl font-bold mb-2">Quản Lý Đặt Phòng</h1>
                      <p className="text-purple-100 text-lg">Theo dõi và xử lý đặt phòng một cách hiệu quả</p>
                    </div>
                  </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full lg:w-auto">
                  <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/30">
                    <div className="text-2xl font-bold text-white">{stats.total}</div>
                    <div className="text-purple-100 text-sm">Tổng cộng</div>
                  </div>
                  <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/30">
                    <div className="text-2xl font-bold text-white">{stats.pending}</div>
                    <div className="text-purple-100 text-sm">Chờ duyệt</div>
                  </div>
                  <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/30">
                    <div className="text-2xl font-bold text-white">{stats.confirmed}</div>
                    <div className="text-purple-100 text-sm">Đã duyệt</div>
                  </div>
                  <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/30">
                    <div className="text-2xl font-bold text-white">{stats.completed}</div>
                    <div className="text-purple-100 text-sm">Hoàn thành</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-8">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-4">
              <Filter className="h-5 w-5 text-gray-600" />
              <h3 className="text-lg font-semibold text-gray-800">Bộ lọc</h3>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">Khách sạn</label>
                <Select value={selectedHotel} onValueChange={setSelectedHotel}>
                  <SelectTrigger className="h-12 border-gray-200 focus:border-purple-400 rounded-xl bg-gray-50">
                    <HotelIcon className="h-4 w-4 mr-2 text-gray-500" />
                    <SelectValue placeholder="Chọn khách sạn" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">🏨 Tất cả khách sạn</SelectItem>
                    {hotels.map((hotel) => (
                      <SelectItem key={hotel.id} value={hotel.id.toString()}>
                        {hotel.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">Trạng thái</label>
                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger className="h-12 border-gray-200 focus:border-purple-400 rounded-xl bg-gray-50">
                    <Sparkles className="h-4 w-4 mr-2 text-gray-500" />
                    <SelectValue placeholder="Chọn trạng thái" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">📋 Tất cả trạng thái</SelectItem>
                    <SelectItem value="pending">⏳ Chờ xác nhận</SelectItem>
                    <SelectItem value="confirmed">✅ Đã xác nhận</SelectItem>
                    <SelectItem value="completed">🎉 Hoàn thành</SelectItem>
                    <SelectItem value="cancelled">❌ Đã hủy</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        {selectedHotel === "all" ? (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-12 text-center">
            <div className="max-w-md mx-auto">
              <div className="w-24 h-24 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <HotelIcon className="h-12 w-12 text-purple-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-3">Chọn khách sạn để bắt đầu</h3>
              <p className="text-gray-500 text-lg">Vui lòng chọn một khách sạn từ bộ lọc để xem danh sách đặt phòng</p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {loading ? (
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-12 text-center">
                <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-purple-600" />
                <p className="text-gray-600 text-lg">Đang tải danh sách đặt phòng...</p>
              </div>
            ) : filteredBookings.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-12 text-center">
                <div className="max-w-md mx-auto">
                  <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Calendar className="h-12 w-12 text-gray-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-3">Không có đặt phòng nào</h3>
                  <p className="text-gray-500 text-lg">Chưa có đặt phòng nào cho khách sạn này</p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {filteredBookings.map((booking, index) => (
                  <Card
                    key={booking.id}
                    className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-white rounded-2xl group"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <CardContent className="p-0">
                      <div className="flex flex-col lg:flex-row">
                        {/* Left Section - Customer Info */}
                        <div className="lg:w-1/3 p-6 bg-gradient-to-br from-gray-50 to-gray-100 border-r border-gray-100">
                          <div className="flex items-start gap-4">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center flex-shrink-0 shadow-lg">
                              <UserIcon className="h-7 w-7 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-2">
                                <Badge variant="outline" className="bg-white border-gray-200 text-gray-700 font-medium">
                                  #{booking.id}
                                </Badge>
                              </div>
                              <h3 className="font-bold text-gray-800 text-lg mb-1">{getCustomerName(booking.User!)}</h3>
                              <div className="space-y-2 text-sm">
                                <div className="flex items-center gap-2 text-gray-600">
                                  <Mail className="h-4 w-4 text-blue-500" />
                                  <span className="truncate">{booking.User?.email || "N/A"}</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-600">
                                  <Phone className="h-4 w-4 text-green-500" />
                                  <span>{getCustomerPhone(booking.User!)}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Middle Section - Booking Details */}
                        <div className="lg:w-1/3 p-6">
                          <div className="space-y-4">
                            <div className="flex items-center gap-3">
                              <Building2 className="h-5 w-5 text-gray-400" />
                              <div>
                                <div className="font-semibold text-gray-800">{booking.Room?.name}</div>
                                <div className="text-sm text-gray-500">{booking.Room?.Hotel?.name}</div>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              <Calendar className="h-5 w-5 text-gray-400" />
                              <div>
                                <div className="font-medium text-gray-800">
                                  {formatDate(booking.start_date)} - {formatDate(booking.end_date)}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {calculateNights(booking.start_date, booking.end_date)} đêm • {booking.roomquanlity}{" "}
                                  phòng
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              <Clock className="h-5 w-5 text-gray-400" />
                              <div>
                                <div className="text-sm text-gray-600">
                                  Đặt lúc: {formatDateTime(booking.create_at)}
                                </div>
                                <div className="text-sm text-gray-500">
                                  Cập nhật: {formatDateTime(booking.update_at)}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Right Section - Status & Actions */}
                        <div className="lg:w-1/3 p-6 bg-gradient-to-br from-gray-50 to-gray-100 border-l border-gray-100">
                          <div className="flex flex-col h-full justify-between">
                            <div className="space-y-4">
                              {getStatusBadge(booking.status)}

                              <div className="text-right">
                                <div className="flex items-center gap-2 justify-end mb-1">
                                  <CreditCard className="h-4 w-4 text-gray-400" />
                                  <span className="text-2xl font-bold text-gray-800">
                                    {formatPrice(booking.total_price)}
                                  </span>
                                </div>
                                <div className="text-sm text-gray-500">Tổng thanh toán</div>
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-2 mt-4">
                              {booking.status === "pending" && (
                                <>
                                  <Button
                                    size="sm"
                                    className="bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600 text-white shadow-lg flex-1"
                                    onClick={() => handleStatusUpdate(booking, "confirmed")}
                                  >
                                    <CheckCircle className="mr-2 h-4 w-4" />
                                    Duyệt
                                  </Button>
                                  <Button
                                    size="sm"
                                    className="bg-gradient-to-r from-red-500 to-rose-500 hover:from-red-600 hover:to-rose-600 text-white shadow-lg flex-1"
                                    onClick={() => handleStatusUpdate(booking, "cancelled")}
                                  >
                                    <XCircle className="mr-2 h-4 w-4" />
                                    Từ chối
                                  </Button>
                                </>
                              )}
                              {booking.status === "confirmed" && (
                                <Button
                                  size="sm"
                                  className="bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white shadow-lg w-full"
                                  onClick={() => handleStatusUpdate(booking, "completed")}
                                >
                                  <Check className="mr-2 h-4 w-4" />
                                  Hoàn thành
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mt-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-sm text-gray-600">
                Hiển thị <span className="font-semibold">{(pagination.page - 1) * pagination.limit + 1}</span> đến{" "}
                <span className="font-semibold">{Math.min(pagination.page * pagination.limit, pagination.total)}</span>{" "}
                trong tổng số <span className="font-semibold">{pagination.total}</span> kết quả
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page === 1}
                  onClick={() => handlePageChange(pagination.page - 1)}
                  className="border-gray-200 hover:bg-gray-50"
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Trước
                </Button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                    let pageNum
                    if (pagination.pages <= 5) {
                      pageNum = i + 1
                    } else if (pagination.page <= 3) {
                      pageNum = i + 1
                    } else if (pagination.page >= pagination.pages - 2) {
                      pageNum = pagination.pages - 4 + i
                    } else {
                      pageNum = pagination.page - 2 + i
                    }

                    return (
                      <Button
                        key={pageNum}
                        variant={pagination.page === pageNum ? "default" : "outline"}
                        size="sm"
                        onClick={() => handlePageChange(pageNum)}
                        className={
                          pagination.page === pageNum
                            ? "bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-lg"
                            : "border-gray-200 hover:bg-gray-50"
                        }
                      >
                        {pageNum}
                      </Button>
                    )
                  })}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page === pagination.pages}
                  onClick={() => handlePageChange(pagination.page + 1)}
                  className="border-gray-200 hover:bg-gray-50"
                >
                  Sau
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Status Update Dialog */}
      <Dialog open={showStatusDialog} onOpenChange={setShowStatusDialog}>
        <DialogContent className="sm:max-w-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-gray-800 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-600" />
              Xác nhận cập nhật trạng thái
            </DialogTitle>
          </DialogHeader>
          {selectedBooking && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-4 rounded-xl border border-purple-100">
                <p className="text-gray-700 mb-4">
                  Bạn có chắc chắn muốn cập nhật trạng thái đặt phòng{" "}
                  <span className="font-semibold text-gray-800">#{selectedBooking.id}</span> của khách{" "}
                  <span className="font-semibold text-gray-800">{getCustomerName(selectedBooking.User!)}</span> thành{" "}
                  <span className="font-semibold text-purple-600">{getStatusConfig(newStatus).label}</span>?
                </p>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Khách hàng:</span>
                      <span className="font-medium">{getCustomerName(selectedBooking.User!)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Email:</span>
                      <span className="font-medium">{selectedBooking.User?.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Phòng:</span>
                      <span className="font-medium">{selectedBooking.Room?.name}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Ngày:</span>
                      <span className="font-medium">
                        {formatDate(selectedBooking.start_date)} - {formatDate(selectedBooking.end_date)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Số đêm:</span>
                      <span className="font-medium">
                        {calculateNights(selectedBooking.start_date, selectedBooking.end_date)} đêm
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tổng tiền:</span>
                      <span className="font-bold text-purple-600">{formatPrice(selectedBooking.total_price)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter className="gap-3">
            <Button
              variant="outline"
              onClick={() => setShowStatusDialog(false)}
              disabled={updatingStatus}
              className="border-gray-200 hover:bg-gray-50"
            >
              Hủy bỏ
            </Button>
            <Button
              onClick={() => selectedBooking && updateBookingStatus(selectedBooking.id, newStatus)}
              disabled={updatingStatus}
              className="bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white shadow-lg"
            >
              {updatingStatus ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Đang cập nhật...
                </>
              ) : (
                <>
                  <Check className="mr-2 h-4 w-4" />
                  Xác nhận
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <FooterBusiness />
    </div>
  )
}
