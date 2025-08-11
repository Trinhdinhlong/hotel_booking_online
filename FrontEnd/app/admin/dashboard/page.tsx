"use client"

import { AvatarFallback } from "@/components/ui/avatar"

import { AvatarImage } from "@/components/ui/avatar"

import { Avatar } from "@/components/ui/avatar"

import { SidebarTrigger } from "@/components/ui/sidebar"

import { SidebarInset } from "@/components/ui/sidebar"

import { SidebarProvider } from "@/components/ui/sidebar"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Building2,
  UserIcon,
  Users,
  Bell,
  Search,
  TrendingUp,
  Calendar,
  MapPin,
  Star,
  Eye,
  Trash2,
  Clock,
  ShieldAlert,
  ShieldCheck,
  Mail,
  Phone,
  CalendarIcon,
  Loader2,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { useRouter } from "next/navigation"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AdminSidebar } from "@/components/admin-sidebar"

interface AdminUser {
  id: number
  username: string
  email: string
  roleid: number
  active: boolean
  create_at: string
  update_at: string
  Role: {
    name: string
  }
  Customer?: {
    id: number
    name: string
    phone: string
    address: string
    gender: string
    birthday: string
  }
}

interface AdminHotel {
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
  status: "pending" | "approved"
  create_at: string
  update_at: string
  User: {
    username: string
    Customer: any
  }
  Utilities: Array<{
    id: number
    name: string
    type: string
    icon: string
  }>
  ImageHotels: Array<{
    id: number
    name: string
    url: string
  }>
  average_rating: string
  total_reviews: number
  rating_distribution: Array<{
    rating: number
    count: number
  }>
}

interface HotelResponse {
  status: number
  message: string
  data: {
    hotels: AdminHotel[]
    pagination: {
      total: number
      page: number
      limit: number
      pages: number
    }
  }
}

interface UserResponse {
  status: number
  message: string
  data: {
    users: AdminUser[]
    pagination: {
      total: number
      page: number
      limit: number
      pages: number
    }
  }
}

interface UserDetailResponse {
  status: number
  message: string
  data: {
    user: AdminUser
  }
}

export default function AdminDashboard() {
  const router = useRouter()
  const [activeView, setActiveView] = useState("hotels")
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [hotels, setHotels] = useState<AdminHotel[]>([])
  const [hotelPagination, setHotelPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    pages: 1,
  })
  const [userPagination, setUserPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    pages: 1,
  })
  const [loadingHotels, setLoadingHotels] = useState(true)
  const [selectedHotel, setSelectedHotel] = useState<AdminHotel | null>(null)
  const [showHotelDetail, setShowHotelDetail] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [hotelToDelete, setHotelToDelete] = useState<AdminHotel | null>(null)
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "approved">("all")
  const [searchTerm, setSearchTerm] = useState("")
  const [userSearchTerm, setUserSearchTerm] = useState("")
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null)
  const [showUserDetail, setShowUserDetail] = useState(false)
  const [loadingUserAction, setLoadingUserAction] = useState(false)
  const [loadingDeleteHotel, setLoadingDeleteHotel] = useState(false)
  const [loadingApproveHotel, setLoadingApproveHotel] = useState<number | null>(null)

  useEffect(() => {
    fetchUsers()
    fetchHotels()
  }, [])

  useEffect(() => {
    fetchHotels(1, 10, statusFilter === "all" ? undefined : statusFilter)
  }, [statusFilter])

  const fetchUsers = async (page = 1, limit = 10) => {
    setLoading(true)
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1]

      if (!token) {
        router.push("/auth/login")
        return
      }

      const response = await fetch(`http://localhost:3000/api/admin/users?page=${page}&limit=${limit}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "Cache-Control": "no-cache",
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: UserResponse = await response.json()

      if (data.status === 200) {
        setUsers(data.data.users)
        setUserPagination(data.data.pagination)
      }
    } catch (error) {
      console.error("Error fetching users:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchUserDetail = async (userId: number) => {
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1]

      if (!token) {
        router.push("/auth/login")
        return null
      }

      const response = await fetch(`http://localhost:3000/api/admin/users/${userId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: UserDetailResponse = await response.json()

      if (data.status === 200) {
        return data.data.user
      }
      return null
    } catch (error) {
      console.error("Error fetching user detail:", error)
      return null
    }
  }

  const updateUserStatus = async (userId: number, active: boolean) => {
    setLoadingUserAction(true)
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1]

      if (!token) {
        router.push("/auth/login")
        return false
      }

      const response = await fetch(`http://localhost:3000/api/admin/users/${userId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ active }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()

      if (result.status === 200) {
        // Cập nhật trạng thái người dùng trong danh sách
        setUsers(users.map((user) => (user.id === userId ? { ...user, active } : user)))

        // Cập nhật trạng thái người dùng đang xem chi tiết nếu có
        if (selectedUser && selectedUser.id === userId) {
          setSelectedUser({ ...selectedUser, active })
        }

        return true
      }
      return false
    } catch (error) {
      console.error("Error updating user status:", error)
      return false
    } finally {
      setLoadingUserAction(false)
    }
  }

  const handleViewUserDetail = async (user: AdminUser) => {
    const userDetail = await fetchUserDetail(user.id)
    if (userDetail) {
      setSelectedUser(userDetail)
      setShowUserDetail(true)
    } else {
      alert("Không thể tải thông tin chi tiết người dùng")
    }
  }

  // Cập nhật function fetchHotels để force refresh và lọc active=true
  const fetchHotels = async (page = 1, limit = 10, status?: string) => {
    setLoadingHotels(true)
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1]

      if (!token) {
        router.push("/auth/login")
        return
      }

      let url = `http://localhost:3000/api/admin/hotels?page=${page}&limit=${limit}`
      if (status && status !== "all") {
        url += `&status=${status}`
      }

      // Thêm timestamp để tránh cache
      url += `&_t=${Date.now()}`

      console.log("Fetching hotels from:", url)

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "Cache-Control": "no-cache", // Tránh cache
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: HotelResponse = await response.json()
      console.log("Fetched hotels data:", data)
      console.log("Raw hotels array:", data.data.hotels)
      console.log("Sample hotel:", data.data.hotels[0])

      if (data.status === 200) {
        // Filter only hotels with pending or approved status
        const filteredHotels = data.data.hotels.filter(
          (hotel) => {
            console.log(`Hotel ${hotel.id}: active=${hotel.active}, status=${hotel.status}`)
            return hotel.status === "pending" || hotel.status === "approved"
          }
        )
        console.log("Filtered hotels:", filteredHotels)
        setHotels(filteredHotels)
        setHotelPagination(data.data.pagination)
      }
    } catch (error) {
      console.error("Error fetching hotels:", error)
    } finally {
      setLoadingHotels(false)
    }
  }

  const approveHotel = async (hotelId: number) => {
    setLoadingApproveHotel(hotelId)
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1]

      if (!token) {
        router.push("/auth/login")
        return
      }

      const response = await fetch(`http://localhost:3000/api/admin/hotels/${hotelId}/approve`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "approved" }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      console.log("Approve result:", result)

      if (result.status === 200) {
        // Cập nhật trạng thái khách sạn trong danh sách
        setHotels(hotels.map((hotel) => (hotel.id === hotelId ? { ...hotel, status: "approved" } : hotel)))

        // Refresh hotels list
        await fetchHotels(
          hotelPagination.page,
          hotelPagination.limit,
          statusFilter === "all" ? undefined : statusFilter,
        )
      } else {
        alert("Duyệt khách sạn thất bại: " + (result.message || "Lỗi không xác định"))
      }
    } catch (error) {
      console.error("Error approving hotel:", error)
      alert(`Lỗi khi duyệt khách sạn: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setLoadingApproveHotel(null)
    }
  }

  // Cập nhật function deleteHotel để xử lý tốt hơn
  const deleteHotel = async (hotelId: number) => {
    setLoadingDeleteHotel(true)
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1]

      if (!token) {
        router.push("/auth/login")
        return
      }

      console.log(`Attempting to delete hotel with ID: ${hotelId}`)

      const response = await fetch(`http://localhost:3000/api/admin/hotels/${hotelId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      })

      const result = await response.json()
      console.log("Delete response:", result)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}, message: ${result.message || "Unknown error"}`)
      }

      // Kiểm tra response status từ API
      if (result.status === 200) {
        console.log("Hotel deleted successfully, refreshing list...")

        // Xóa khách sạn khỏi state trước khi refresh
        setHotels(hotels.filter((hotel) => hotel.id !== hotelId))

        // Force refresh danh sách khách sạn
        await fetchHotels(
          hotelPagination.page,
          hotelPagination.limit,
          statusFilter === "all" ? undefined : statusFilter,
        )

        // Đóng dialog
        setShowDeleteDialog(false)
        setHotelToDelete(null)

        console.log("Hotel list refreshed")
      } else {
        throw new Error(result.message || "Xóa khách sạn thất bại")
      }
    } catch (error) {
      console.error("Error deleting hotel:", error)
      alert(`Lỗi khi xóa khách sạn: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setLoadingDeleteHotel(false)
    }
  }

  const handleLogout = () => {
    localStorage.clear()
    document.cookie.split(";").forEach((cookie) => {
      document.cookie = cookie.replace(/^ +/, "").replace(/=.*/, `=;expires=${new Date().toUTCString()};path=/`)
    })
    router.push("/auth/login")
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "rejected":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "approved":
        return "Đã duyệt"
      case "pending":
        return "Chờ duyệt"
      case "rejected":
        return "Từ chối"
      default:
        return "Không xác định"
    }
  }

  const filteredHotels = hotels.filter((hotel) => {
    const matchesSearch =
      hotel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      hotel.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      hotel.User.username.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || hotel.status === statusFilter

    return matchesSearch && matchesStatus
  })

  console.log("Current hotels state:", hotels)
  console.log("Search term:", searchTerm)
  console.log("Status filter:", statusFilter)
  console.log("Final filtered hotels:", filteredHotels)

  const filteredUsers = users.filter((user) => {
    return (
      user.username.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
      (user.Role?.name || "").toLowerCase().includes(userSearchTerm.toLowerCase())
    )
  })

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <AdminSidebar activeView={activeView} onViewChange={setActiveView} onLogout={handleLogout} />

        <SidebarInset className="flex-1">
          {/* Header */}
          <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur-sm">
            <div className="flex h-16 items-center gap-4 px-6">
              <SidebarTrigger className="h-8 w-8" />
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gray-900">
                  {activeView === "hotels" ? "Quản lý khách sạn" : "Quản lý tài khoản"}
                </h1>
              </div>
              <div className="flex items-center gap-3">
                {/* <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input placeholder="Tìm kiếm..." className="pl-10 w-64" />
                </div>
                <Button size="icon" variant="ghost" className="relative">
                  <Bell className="h-5 w-5" />
                  <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full"></span>
                </Button> */}
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 p-6">
            {activeView === "hotels" ? (
              <div className="space-y-6">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-blue-100 text-sm font-medium">Tổng khách sạn</p>
                          <p className="text-3xl font-bold">{hotels.length}</p>
                        </div>
                        <Building2 className="h-8 w-8 text-blue-200" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-0 shadow-lg bg-gradient-to-r from-green-500 to-emerald-600 text-white">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-green-100 text-sm font-medium">Đã duyệt</p>
                          <p className="text-3xl font-bold">{hotels.filter((h) => h.status === "approved").length}</p>
                        </div>
                        <TrendingUp className="h-8 w-8 text-green-200" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-0 shadow-lg bg-gradient-to-r from-yellow-500 to-orange-500 text-white">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-yellow-100 text-sm font-medium">Chờ duyệt</p>
                          <p className="text-3xl font-bold">{hotels.filter((h) => h.status === "pending").length}</p>
                        </div>
                        <Calendar className="h-8 w-8 text-yellow-200" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-0 shadow-lg bg-gradient-to-r from-purple-500 to-pink-600 text-white">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-purple-100 text-sm font-medium">Tổng đánh giá</p>
                          <p className="text-3xl font-bold">
                            {hotels.reduce((acc, hotel) => acc + hotel.total_reviews, 0)}
                          </p>
                        </div>
                        <Star className="h-8 w-8 text-purple-200" />
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Hotels Table */}
                <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                  <CardHeader className="pb-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-xl font-bold">Danh sách khách sạn</CardTitle>
                        <CardDescription>Quản lý và theo dõi tất cả khách sạn trong hệ thống</CardDescription>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <label className="text-sm font-medium">Trạng thái:</label>
                          <Select
                            value={statusFilter}
                            onValueChange={(value: "all" | "pending" | "approved") => setStatusFilter(value)}
                          >
                            <SelectTrigger className="w-40">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">Tất cả</SelectItem>
                              <SelectItem value="pending">Chờ duyệt</SelectItem>
                              <SelectItem value="approved">Đã duyệt</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                          <Input
                            placeholder="Tìm kiếm khách sạn..."
                            className="pl-10 w-64"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {loadingHotels ? (
                      <div className="text-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                        <p className="mt-2 text-gray-500">Đang tải...</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {filteredHotels.map((hotel) => (
                          <div
                            key={hotel.id}
                            className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:shadow-md transition-all duration-200 bg-white"
                          >
                            <div className="flex items-center space-x-4">
                              <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100">
                                {hotel.ImageHotels && hotel.ImageHotels.length > 0 ? (
                                  <img
                                    src={`http://localhost:3000${hotel.ImageHotels[0].url}`}
                                    alt={hotel.name}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full bg-gradient-to-r from-blue-100 to-indigo-100 flex items-center justify-center">
                                    <Building2 className="h-8 w-8 text-blue-600" />
                                  </div>
                                )}
                              </div>
                              <div>
                                <h3 className="font-semibold text-gray-900">{hotel.name}</h3>
                                <div className="flex items-center text-sm text-gray-500 mt-1">
                                  <MapPin className="h-4 w-4 mr-1" />
                                  {hotel.address}
                                </div>
                                <p className="text-xs text-gray-400 mt-1">Chủ sở hữu: {hotel.User.username}</p>
                              </div>
                            </div>

                            <div className="flex items-center space-x-6">
                              <div className="text-center">
                                <p className="text-sm font-medium text-gray-900">{hotel.Utilities.length}</p>
                                <p className="text-xs text-gray-500">Tiện ích</p>
                              </div>
                              <div className="text-center">
                                <div className="flex items-center">
                                  <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                                  <span className="text-sm font-medium">
                                    {Number.parseFloat(hotel.average_rating).toFixed(1)}
                                  </span>
                                </div>
                                <p className="text-xs text-gray-500">{hotel.total_reviews} đánh giá</p>
                              </div>
                              <div className="text-center">
                                <p className="text-sm font-medium text-gray-900">
                                  {new Date(hotel.create_at).toLocaleDateString("vi-VN")}
                                </p>
                                <p className="text-xs text-gray-500">Ngày tạo</p>
                              </div>
                              <Badge className={getStatusColor(hotel.status)}>{getStatusText(hotel.status)}</Badge>
                              <div className="flex items-center space-x-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setSelectedHotel(hotel)
                                    setShowHotelDetail(true)
                                  }}
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                                {hotel.status === "pending" && (
                                  <Button
                                    size="sm"
                                    className="bg-green-600 hover:bg-green-700 text-white"
                                    onClick={() => approveHotel(hotel.id)}
                                    disabled={loadingApproveHotel === hotel.id}
                                  >
                                    {loadingApproveHotel === hotel.id ? (
                                      <Loader2 className="h-4 w-4 animate-spin mr-1" />
                                    ) : null}
                                    Duyệt
                                  </Button>
                                )}
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-red-600 hover:bg-red-50"
                                  onClick={() => {
                                    setHotelToDelete(hotel)
                                    setShowDeleteDialog(true)
                                  }}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                        {filteredHotels.length === 0 && !loadingHotels && (
                          <div className="text-center py-8">
                            <p className="text-gray-500">Không tìm thấy khách sạn phù hợp</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Pagination */}
                    {hotelPagination.pages > 1 && (
                      <div className="flex items-center justify-between mt-6 pt-6 border-t">
                        <p className="text-sm text-gray-600">
                          Hiển thị {(hotelPagination.page - 1) * hotelPagination.limit + 1} -{" "}
                          {Math.min(hotelPagination.page * hotelPagination.limit, hotelPagination.total)} trong tổng số{" "}
                          {hotelPagination.total} khách sạn
                        </p>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => fetchHotels(hotelPagination.page - 1)}
                            disabled={hotelPagination.page === 1}
                          >
                            Trước
                          </Button>
                          {Array.from({ length: Math.min(5, hotelPagination.pages) }, (_, i) => {
                            let pageNum = i + 1
                            if (hotelPagination.pages > 5) {
                              if (hotelPagination.page <= 3) {
                                pageNum = i + 1
                              } else if (hotelPagination.page >= hotelPagination.pages - 2) {
                                pageNum = hotelPagination.pages - 4 + i
                              } else {
                                pageNum = hotelPagination.page - 2 + i
                              }
                            }
                            return (
                              <Button
                                key={pageNum}
                                variant={hotelPagination.page === pageNum ? "default" : "outline"}
                                size="sm"
                                onClick={() => fetchHotels(pageNum)}
                                className={hotelPagination.page === pageNum ? "bg-blue-600 text-white" : ""}
                              >
                                {pageNum}
                              </Button>
                            )
                          })}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => fetchHotels(hotelPagination.page + 1)}
                            disabled={hotelPagination.page === hotelPagination.pages}
                          >
                            Sau
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="space-y-6">
                {/* User Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-blue-100 text-sm font-medium">Tổng người dùng</p>
                          <p className="text-3xl font-bold">{users.length}</p>
                        </div>
                        <Users className="h-8 w-8 text-blue-200" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-0 shadow-lg bg-gradient-to-r from-green-500 to-emerald-600 text-white">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-green-100 text-sm font-medium">Doanh nghiệp</p>
                          <p className="text-3xl font-bold">
                            {users.filter((user) => user.Role.name === "business").length}
                          </p>
                        </div>
                        <Building2 className="h-8 w-8 text-green-200" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-0 shadow-lg bg-gradient-to-r from-purple-500 to-pink-600 text-white">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-purple-100 text-sm font-medium">Khách hàng</p>
                          <p className="text-3xl font-bold">
                            {users.filter((user) => user.Role.name === "user").length}
                          </p>
                        </div>
                        <UserIcon className="h-8 w-8 text-purple-200" />
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Users Table */}
                <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                  <CardHeader className="pb-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-xl font-bold">Danh sách tài khoản</CardTitle>
                        <CardDescription>Quản lý tất cả tài khoản người dùng trong hệ thống</CardDescription>
                      </div>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                          placeholder="Tìm kiếm người dùng..."
                          className="pl-10 w-64"
                          value={userSearchTerm}
                          onChange={(e) => setUserSearchTerm(e.target.value)}
                        />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {loading ? (
                      <div className="text-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                        <p className="mt-2 text-gray-500">Đang tải...</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {filteredUsers.map((user) => (
                          <div
                            key={user.id}
                            className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:shadow-md transition-all duration-200 bg-white"
                          >
                            <div className="flex items-center space-x-4">
                              <Avatar className="h-12 w-12">
                                <AvatarImage src="/placeholder.svg?height=48&width=48" />
                                <AvatarFallback className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold">
                                  {user.username.charAt(0).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <h3 className="font-semibold text-gray-900">{user.username}</h3>
                                <p className="text-sm text-gray-500">{user.email}</p>
                              </div>
                            </div>

                            <div className="flex items-center space-x-6">
                              <Badge
                                variant={user.Role.name === "business" ? "default" : "secondary"}
                                className={
                                  user.Role.name === "business"
                                    ? "bg-blue-100 text-blue-800"
                                    : "bg-gray-100 text-gray-800"
                                }
                              >
                                {user.Role.name === "business" ? "Doanh nghiệp" : "Khách hàng"}
                              </Badge>
                              <Badge variant={user.active ? "default" : "destructive"}>
                                {user.active ? "Hoạt động" : "Tạm khóa"}
                              </Badge>
                              <p className="text-sm text-gray-500">
                                {new Date(user.create_at).toLocaleDateString("vi-VN")}
                              </p>
                              <div className="flex items-center space-x-2">
                                <Button size="sm" variant="outline" onClick={() => handleViewUserDetail(user)}>
                                  <Eye className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant={user.active ? "destructive" : "outline"}
                                  className={user.active ? "" : "text-green-600 hover:bg-green-50"}
                                  onClick={() => updateUserStatus(user.id, !user.active)}
                                  disabled={loadingUserAction}
                                >
                                  {loadingUserAction ? (
                                    <Loader2 className="h-4 w-4 animate-spin mr-1" />
                                  ) : user.active ? (
                                    <ShieldAlert className="h-4 w-4 mr-1" />
                                  ) : (
                                    <ShieldCheck className="h-4 w-4 mr-1" />
                                  )}
                                  {user.active ? "Khóa" : "Mở khóa"}
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                        {filteredUsers.length === 0 && !loading && (
                          <div className="text-center py-8">
                            <p className="text-gray-500">Không tìm thấy người dùng phù hợp</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Pagination */}
                    {userPagination.pages > 1 && (
                      <div className="flex items-center justify-between mt-6 pt-6 border-t">
                        <p className="text-sm text-gray-600">
                          Hiển thị {(userPagination.page - 1) * userPagination.limit + 1} -{" "}
                          {Math.min(userPagination.page * userPagination.limit, userPagination.total)} trong tổng số{" "}
                          {userPagination.total} người dùng
                        </p>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => fetchUsers(userPagination.page - 1)}
                            disabled={userPagination.page === 1}
                          >
                            Trước
                          </Button>
                          {Array.from({ length: Math.min(5, userPagination.pages) }, (_, i) => {
                            let pageNum = i + 1
                            if (userPagination.pages > 5) {
                              if (userPagination.page <= 3) {
                                pageNum = i + 1
                              } else if (userPagination.page >= userPagination.pages - 2) {
                                pageNum = userPagination.pages - 4 + i
                              } else {
                                pageNum = userPagination.page - 2 + i
                              }
                            }
                            return (
                              <Button
                                key={pageNum}
                                variant={userPagination.page === pageNum ? "default" : "outline"}
                                size="sm"
                                onClick={() => fetchUsers(pageNum)}
                                className={userPagination.page === pageNum ? "bg-blue-600 text-white" : ""}
                              >
                                {pageNum}
                              </Button>
                            )
                          })}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => fetchUsers(userPagination.page + 1)}
                            disabled={userPagination.page === userPagination.pages}
                          >
                            Sau
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
          </main>
        </SidebarInset>
      </div>

      {/* Hotel Detail Dialog */}
      <Dialog open={showHotelDetail} onOpenChange={setShowHotelDetail}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">Chi tiết khách sạn</DialogTitle>
          </DialogHeader>
          {selectedHotel && (
            <div className="space-y-6">
              {/* Hotel Images */}
              {selectedHotel.ImageHotels && selectedHotel.ImageHotels.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-semibold text-lg">Hình ảnh khách sạn</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {selectedHotel.ImageHotels.map((image) => (
                      <div key={image.id} className="aspect-video rounded-lg overflow-hidden">
                        <img
                          src={`http://localhost:3000${image.url}`}
                          alt={image.name}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Basic Information */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="font-semibold text-gray-900 block mb-1">Tên khách sạn</label>
                    <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedHotel.name}</p>
                  </div>
                  <div>
                    <label className="font-semibold text-gray-900 block mb-1">Địa chỉ</label>
                    <p className="text-gray-700 bg-gray-50 p-3 rounded-lg flex items-start gap-2">
                      <MapPin className="h-5 w-5 mt-0.5 text-gray-500 flex-shrink-0" />
                      {selectedHotel.address}
                    </p>
                  </div>
                  <div>
                    <label className="font-semibold text-gray-900 block mb-1">Chủ sở hữu</label>
                    <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedHotel.User.username}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="font-semibold text-gray-900 block mb-1">Trạng thái</label>
                    <Badge className={`${getStatusColor(selectedHotel.status)} border font-medium text-sm px-3 py-1`}>
                      {getStatusText(selectedHotel.status)}
                    </Badge>
                  </div>
                  <div>
                    <label className="font-semibold text-gray-900 block mb-1">Đánh giá</label>
                    <div className="flex items-center gap-2 bg-gray-50 p-3 rounded-lg">
                      <Star className="h-5 w-5 text-yellow-400 fill-current" />
                      <span className="font-medium">{Number.parseFloat(selectedHotel.average_rating).toFixed(1)}</span>
                      <span className="text-gray-500">({selectedHotel.total_reviews} đánh giá)</span>
                    </div>
                  </div>
                  <div>
                    <label className="font-semibold text-gray-900 block mb-1">Ngày tạo</label>
                    <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">
                      {new Date(selectedHotel.create_at).toLocaleDateString("vi-VN")}
                    </p>
                  </div>
                </div>
              </div>

              {/* Description */}
              {selectedHotel.description && (
                <div>
                  <label className="font-semibold text-gray-900 block mb-2">Mô tả</label>
                  <p className="text-gray-700 bg-gray-50 p-4 rounded-lg leading-relaxed">{selectedHotel.description}</p>
                </div>
              )}

              {/* Check-in/Check-out Times */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <label className="font-semibold text-blue-900 block mb-2 flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Giờ nhận phòng
                  </label>
                  <p className="text-blue-800 font-medium">
                    {selectedHotel.start_checkin} - {selectedHotel.end_checkin}
                  </p>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg">
                  <label className="font-semibold text-orange-900 block mb-2 flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Giờ trả phòng
                  </label>
                  <p className="text-orange-800 font-medium">
                    {selectedHotel.start_checkout} - {selectedHotel.end_checkout}
                  </p>
                </div>
              </div>

              {/* Utilities */}
              {selectedHotel.Utilities && selectedHotel.Utilities.length > 0 && (
                <div>
                  <label className="font-semibold text-gray-900 block mb-3">Tiện ích khách sạn</label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {selectedHotel.Utilities.map((utility) => (
                      <div key={utility.id} className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-blue-600 text-xs">{utility.icon}</span>
                        </div>
                        <span className="text-gray-700 font-medium">{utility.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* User Detail Dialog */}
      <Dialog open={showUserDetail} onOpenChange={setShowUserDetail}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">Chi tiết người dùng</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row gap-6 items-start">
                <div className="md:w-1/3 flex flex-col items-center">
                  <Avatar className="h-32 w-32">
                    <AvatarImage src="/placeholder.svg?height=128&width=128" />
                    <AvatarFallback className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-4xl">
                      {selectedUser.username.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="mt-4 text-center">
                    <h3 className="text-xl font-bold">{selectedUser.username}</h3>
                    <Badge
                      variant={selectedUser.Role.name === "business" ? "default" : "secondary"}
                      className={`mt-2 ${
                        selectedUser.Role.name === "business"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {selectedUser.Role.name === "business" ? "Doanh nghiệp" : "Khách hàng"}
                    </Badge>
                    <Badge variant={selectedUser.active ? "default" : "destructive"} className="mt-2 ml-2">
                      {selectedUser.active ? "Hoạt động" : "Tạm khóa"}
                    </Badge>
                  </div>
                </div>

                <div className="md:w-2/3 space-y-4">
                  <div>
                    <label className="font-semibold text-gray-900 block mb-1">Email</label>
                    <div className="flex items-center gap-2 bg-gray-50 p-3 rounded-lg">
                      <Mail className="h-5 w-5 text-gray-500" />
                      <span>{selectedUser.email}</span>
                    </div>
                  </div>

                  {selectedUser.Customer && (
                    <>
                      {selectedUser.Customer.name && (
                        <div>
                          <label className="font-semibold text-gray-900 block mb-1">Họ tên</label>
                          <p className="bg-gray-50 p-3 rounded-lg">{selectedUser.Customer.name}</p>
                        </div>
                      )}

                      {selectedUser.Customer.phone && (
                        <div>
                          <label className="font-semibold text-gray-900 block mb-1">Số điện thoại</label>
                          <div className="flex items-center gap-2 bg-gray-50 p-3 rounded-lg">
                            <Phone className="h-5 w-5 text-gray-500" />
                            <span>{selectedUser.Customer.phone}</span>
                          </div>
                        </div>
                      )}

                      {selectedUser.Customer.address && (
                        <div>
                          <label className="font-semibold text-gray-900 block mb-1">Địa chỉ</label>
                          <div className="flex items-start gap-2 bg-gray-50 p-3 rounded-lg">
                            <MapPin className="h-5 w-5 mt-0.5 text-gray-500" />
                            <span>{selectedUser.Customer.address}</span>
                          </div>
                        </div>
                      )}

                      {selectedUser.Customer.birthday && (
                        <div>
                          <label className="font-semibold text-gray-900 block mb-1">Ngày sinh</label>
                          <div className="flex items-center gap-2 bg-gray-50 p-3 rounded-lg">
                            <CalendarIcon className="h-5 w-5 text-gray-500" />
                            <span>{new Date(selectedUser.Customer.birthday).toLocaleDateString("vi-VN")}</span>
                          </div>
                        </div>
                      )}

                      {selectedUser.Customer.gender && (
                        <div>
                          <label className="font-semibold text-gray-900 block mb-1">Giới tính</label>
                          <p className="bg-gray-50 p-3 rounded-lg">
                            {selectedUser.Customer.gender === "male" ? "Nam" : "Nữ"}
                          </p>
                        </div>
                      )}
                    </>
                  )}

                  <div>
                    <label className="font-semibold text-gray-900 block mb-1">Ngày tạo tài khoản</label>
                    <div className="flex items-center gap-2 bg-gray-50 p-3 rounded-lg">
                      <CalendarIcon className="h-5 w-5 text-gray-500" />
                      <span>{new Date(selectedUser.create_at).toLocaleDateString("vi-VN")}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <Button
                  variant={selectedUser.active ? "destructive" : "default"}
                  onClick={() => updateUserStatus(selectedUser.id, !selectedUser.active)}
                  disabled={loadingUserAction}
                >
                  {loadingUserAction ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : selectedUser.active ? (
                    <ShieldAlert className="h-4 w-4 mr-2" />
                  ) : (
                    <ShieldCheck className="h-4 w-4 mr-2" />
                  )}
                  {selectedUser.active ? "Khóa tài khoản" : "Mở khóa tài khoản"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-red-600">Xác nhận xóa khách sạn</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-red-50 p-4 rounded-lg">
              <p className="text-red-800">
                Bạn có chắc chắn muốn xóa khách sạn <strong>"{hotelToDelete?.name}"</strong>?
              </p>
              <p className="text-red-700 text-sm mt-2">
                Hành động này không thể hoàn tác và sẽ xóa tất cả dữ liệu liên quan.
              </p>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Hủy bỏ
            </Button>
            <Button
              variant="destructive"
              onClick={() => hotelToDelete && deleteHotel(hotelToDelete.id)}
              className="bg-red-600 hover:bg-red-700"
              disabled={loadingDeleteHotel}
            >
              {loadingDeleteHotel ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Trash2 className="mr-2 h-4 w-4" />
              )}
              Xóa khách sạn
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SidebarProvider>
  )
}
