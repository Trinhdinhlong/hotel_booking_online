"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import {
  Edit,
  LayoutGrid,
  List,
  MapPin,
  Plus,
  Search,
  Trash2,
  HotelIcon,
  Bed,
  Eye,
  Loader2,
  Star,
  Users,
  Calendar,
  Clock,
  Wifi,
  Car,
  Coffee,
  Dumbbell,
  Waves,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import HeaderBusiness from "@/components/header-business"
import HotelFormDialog from "@/components/hotel-form"
import RoomManagement from "@/components/room-management"
import ImageWithAuth from "@/components/ImageWithAuth"

// Types
interface Hotel {
  id: number
  name: string
  address: string
  description: string
  start_checkin: string
  end_checkin: string
  start_checkout: string
  end_checkout: string
  link: string
  active: boolean
  ImageHotels: { id: number; name: string; url: string }[]
  HotelUtilities: { id: number; name: string; type: string }[]
  Rooms: Room[]
  status: string
  average_rating: string
  total_reviews: number
}

interface Room {
  id: number
  name: string
  qualitypeople: number
  price: string
  hotelid: number
  active: boolean
}

const utilityIcons: { [key: string]: any } = {
  wifi: Wifi,
  parking: Car,
  restaurant: Coffee,
  gym: Dumbbell,
  pool: Waves,
}

export default function BusinessPropertiesPage() {
  const { toast } = useToast()
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [hotels, setHotels] = useState<Hotel[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, pages: 1 })

  // Hotel dialogs
  const [showHotelForm, setShowHotelForm] = useState(false)
  const [showHotelDetail, setShowHotelDetail] = useState(false)
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null)

  // Room management
  const [showRoomManagement, setShowRoomManagement] = useState(false)

  // Delete confirmation
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [hotelToDelete, setHotelToDelete] = useState<Hotel | null>(null)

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

  const fetchHotels = async (page = 1, limit = 12) => {
    setLoading(true)
    try {
      const token = getToken()
      if (!token) {
        toast({
          title: "Lỗi",
          description: "Vui lòng đăng nhập lại",
          variant: "destructive",
        })
        return
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/business/hotels?page=${page}&limit=${limit}&status=approved`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        },
      )

      const data = await res.json()
      if (data.status === 200) {
        // Map lại để thêm HotelUtilities cho tương thích code cũ
        const hotelsWithUtilities = (data.data.hotels || []).map((hotel: any) => ({
          ...hotel,
          HotelUtilities: hotel.Utilities || [],
        }))
        setHotels(hotelsWithUtilities)
        setPagination(data.data.pagination || { page, limit, total: 0, pages: 1 })
      }
    } catch (error: any) {
      console.error("Error fetching hotels:", error)
      toast({
        title: "Lỗi",
        description: "Không thể tải danh sách khách sạn",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const filteredHotels = hotels.filter(
    (hotel) =>
      hotel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      hotel.address.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleAddHotel = () => {
    setSelectedHotel(null)
    setShowHotelForm(true)
  }

  const handleEditHotel = (hotel: Hotel) => {
    setSelectedHotel(hotel)
    setShowHotelForm(true)
  }

  const handleViewHotel = (hotel: Hotel) => {
    setSelectedHotel(hotel)
    setShowHotelDetail(true)
  }

  const handleManageRooms = (hotel: Hotel) => {
    setSelectedHotel(hotel)
    setShowRoomManagement(true)
  }

  const handleDeleteHotel = (hotel: Hotel) => {
    setHotelToDelete(hotel)
    setShowDeleteDialog(true)
  }

  const confirmDeleteHotel = async () => {
    if (!hotelToDelete) return

    try {
      const token = getToken()
      if (!token) throw new Error("No token found")

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/hotels/${hotelToDelete.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true",
        },
      })

      const data = await res.json()
      if (data.status === 200) {
        toast({
          title: "Thành công",
          description: "Xóa khách sạn thành công",
        })
        fetchHotels()
      } else {
        throw new Error(data.message || "Xóa khách sạn thất bại")
      }
    } catch (error: any) {
      toast({
        title: "Lỗi",
        description: error.message || "Có lỗi xảy ra khi xóa khách sạn",
        variant: "destructive",
      })
    } finally {
      setShowDeleteDialog(false)
      setHotelToDelete(null)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800 border-green-200"
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "rejected":
        return "bg-red-100 text-red-800 border-red-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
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

  // Helper function to get hotel image name
  const getHotelImageName = (hotel: Hotel, index: number = 0): string | undefined => {
    if (hotel.ImageHotels && hotel.ImageHotels.length > index) {
      return hotel.ImageHotels[index].name
    }
    return undefined
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <HeaderBusiness />

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            <div className="space-y-2">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Quản lý khách sạn
              </h1>
              <p className="text-gray-600 text-lg">Quản lý khách sạn và phòng của bạn một cách hiệu quả</p>
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <Bed className="h-4 w-4" />
                  {hotels.length} khách sạn
                </span>
                <span className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {hotels.reduce((acc, hotel) => acc + (hotel.Rooms?.length || 0), 0)} phòng
                </span>
              </div>
            </div>
            <Button
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 px-6 py-3"
              onClick={handleAddHotel}
            >
              <Plus className="mr-2 h-5 w-5" />
              Thêm khách sạn mới
            </Button>
          </div>
        </div>

        {/* Search and Controls */}
        <Card className="mb-8 border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row gap-4 items-center">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  placeholder="Tìm kiếm theo tên khách sạn hoặc địa chỉ..."
                  className="pl-12 h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500/20"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500 mr-2">Hiển thị:</span>
                <div className="flex border border-gray-200 rounded-lg overflow-hidden">
                  <Button
                    variant={viewMode === "grid" ? "default" : "ghost"}
                    size="sm"
                    className={`rounded-none ${viewMode === "grid" ? "bg-blue-600 text-white" : "hover:bg-gray-50"}`}
                    onClick={() => setViewMode("grid")}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === "list" ? "default" : "ghost"}
                    size="sm"
                    className={`rounded-none ${viewMode === "list" ? "bg-blue-600 text-white" : "hover:bg-gray-50"}`}
                    onClick={() => setViewMode("list")}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Hotels Display */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center space-y-4">
              <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto" />
              <p className="text-gray-600 text-lg">Đang tải danh sách khách sạn...</p>
            </div>
          </div>
        ) : filteredHotels.length === 0 ? (
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardContent className="p-12 text-center">
              <div className="space-y-4">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
                  <Bed className="h-10 w-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900">Chưa có khách sạn nào</h3>
                <p className="text-gray-600">
                  {searchTerm
                    ? "Không tìm thấy khách sạn phù hợp với từ khóa tìm kiếm"
                    : "Hãy thêm khách sạn đầu tiên của bạn"}
                </p>
                {!searchTerm && (
                  <Button
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                    onClick={handleAddHotel}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Thêm khách sạn mới
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredHotels.map((hotel) => (
              <Card
                key={hotel.id}
                className="group overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-300 bg-white/90 backdrop-blur-sm hover:-translate-y-1"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <ImageWithAuth
                    imageName={getHotelImageName(hotel, 0)}
                    alt={hotel.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <div className="absolute top-4 right-4">
                    <Badge className={`${getStatusColor(hotel.status)} border font-medium`}>
                      {getStatusText(hotel.status)}
                    </Badge>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="font-bold text-xl text-white mb-1 line-clamp-1">{hotel.name}</h3>
                    <div className="flex items-center text-white/90 text-sm">
                      <MapPin className="h-4 w-4 mr-1 flex-shrink-0" />
                      <span className="line-clamp-1">{hotel.address}</span>
                    </div>
                  </div>
                </div>

                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <Bed className="h-4 w-4" />
                      <span>{hotel.Rooms?.length || 0} phòng</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span>{hotel.average_rating ? parseFloat(hotel.average_rating).toFixed(1) : "0.0"}</span>
                    </div>
                  </div>

                  {hotel.HotelUtilities && hotel.HotelUtilities.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {hotel.HotelUtilities.slice(0, 3).map((utility) => {
                        const IconComponent = utilityIcons[utility.icon?.toLowerCase()] || Coffee
                        return (
                          <div
                            key={utility.id}
                            className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded-full text-xs text-gray-600"
                          >
                            <IconComponent className="h-3 w-3" />
                            <span>{utility.name}</span>
                          </div>
                        )
                      })}
                      {hotel.HotelUtilities.length > 3 && (
                        <div className="bg-gray-100 px-2 py-1 rounded-full text-xs text-gray-600">
                          +{hotel.HotelUtilities.length - 3}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewHotel(hotel)}
                      className="hover:bg-blue-50 hover:border-blue-300"
                    >
                      <Eye className="mr-1 h-4 w-4" />
                      Chi tiết
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleManageRooms(hotel)}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      <Bed className="mr-1 h-4 w-4" />
                      Phòng
                    </Button>
                  </div>

                  <div className="flex gap-2 pt-2 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditHotel(hotel)}
                      className="flex-1 hover:bg-gray-50"
                    >
                      <Edit className="mr-1 h-4 w-4" />
                      Chỉnh sửa
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteHotel(hotel)}
                      className="text-red-600 hover:bg-red-50 hover:border-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredHotels.map((hotel) => (
              <Card
                key={hotel.id}
                className="border-0 shadow-lg hover:shadow-xl transition-all duration-200 bg-white/90 backdrop-blur-sm"
              >
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row gap-6">
                    <div className="lg:w-80 flex-shrink-0">
                      <div className="aspect-[4/3] rounded-xl overflow-hidden">
                        <ImageWithAuth
                          imageName={getHotelImageName(hotel, 0)}
                          alt={hotel.name}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    </div>

                    <div className="flex-1 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-3">
                            <h3 className="font-bold text-2xl text-gray-900">{hotel.name}</h3>
                            <Badge className={`${getStatusColor(hotel.status)} border font-medium`}>
                              {getStatusText(hotel.status)}
                            </Badge>
                          </div>
                          <div className="flex items-center text-gray-600">
                            <MapPin className="h-5 w-5 mr-2 flex-shrink-0" />
                            <span>{hotel.address}</span>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              <Bed className="h-4 w-4" />
                              <span>{hotel.Rooms?.length || 0} phòng</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                              <span>{hotel.average_rating ? parseFloat(hotel.average_rating).toFixed(1) : "0.0"} ({hotel.total_reviews || 0} đánh giá)</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {hotel.description && <p className="text-gray-600 line-clamp-2">{hotel.description}</p>}

                      {hotel.HotelUtilities && hotel.HotelUtilities.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {hotel.HotelUtilities.map((utility) => {
                            const IconComponent = utilityIcons[utility.icon?.toLowerCase()] || Coffee
                            return (
                              <div
                                key={utility.id}
                                className="flex items-center gap-1 bg-gray-100 px-3 py-1 rounded-full text-sm text-gray-600"
                              >
                                <IconComponent className="h-4 w-4" />
                                <span>{utility.name}</span>
                              </div>
                            )
                          })}
                        </div>
                      )}

                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          <span>
                            Nhận phòng: {hotel.start_checkin || "--"} - {hotel.end_checkin || "--"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          <span>
                            Trả phòng: {hotel.start_checkout || "--"} - {hotel.end_checkout || "--"}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3 pt-4 border-t">
                        <Button
                          variant="outline"
                          onClick={() => handleViewHotel(hotel)}
                          className="hover:bg-blue-50 hover:border-blue-300"
                        >
                          <Eye className="mr-2 h-4 w-4" />
                          Xem chi tiết
                        </Button>
                        <Button
                          onClick={() => handleManageRooms(hotel)}
                          className="bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          <Bed className="mr-2 h-4 w-4" />
                          Quản lý phòng
                        </Button>
                        <Button variant="outline" onClick={() => handleEditHotel(hotel)} className="hover:bg-gray-50">
                          <Edit className="mr-2 h-4 w-4" />
                          Chỉnh sửa
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => handleDeleteHotel(hotel)}
                          className="text-red-600 hover:bg-red-50 hover:border-red-300"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Xóa
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <Card className="mt-8 border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  Hiển thị {(pagination.page - 1) * pagination.limit + 1} -{" "}
                  {Math.min(pagination.page * pagination.limit, pagination.total)} trong tổng số {pagination.total}{" "}
                  khách sạn
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchHotels(pagination.page - 1)}
                    disabled={pagination.page === 1}
                    className="hover:bg-gray-50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Trước
                  </Button>

                  <div className="flex gap-1">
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
                          onClick={() => fetchHotels(pageNum)}
                          className={pagination.page === pageNum ? "bg-blue-600 text-white" : "hover:bg-gray-50"}
                        >
                          {pageNum}
                        </Button>
                      )
                    })}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchHotels(pagination.page + 1)}
                    disabled={pagination.page === pagination.pages}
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
      </main>

      {/* Hotel Form Dialog */}
      <HotelFormDialog
        open={showHotelForm}
        onOpenChange={setShowHotelForm}
        hotel={selectedHotel}
        onSuccess={() => {
          setShowHotelForm(false)
          setSelectedHotel(null)
          fetchHotels()
        }}
      />

      {/* Room Management Dialog */}
      <RoomManagement
        open={showRoomManagement}
        onOpenChange={setShowRoomManagement}
        hotel={selectedHotel}
        onSuccess={() => {
          setShowRoomManagement(false)
          setSelectedHotel(null)
          fetchHotels()
        }}
      />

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
                        <ImageWithAuth
                          imageName={image.name}
                          alt={`${selectedHotel.name} - Ảnh ${image.id}`}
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
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="font-semibold text-gray-900 block mb-1">Trạng thái</label>
                    <Badge className={`${getStatusColor(selectedHotel.status)} border font-medium text-sm px-3 py-1`}>
                      {getStatusText(selectedHotel.status)}
                    </Badge>
                  </div>
                  <div>
                    <label className="font-semibold text-gray-900 block mb-1">Số lượng phòng</label>
                    <p className="text-gray-700 bg-gray-50 p-3 rounded-lg flex items-center gap-2">
                      <Bed className="h-5 w-5 text-gray-500" />
                      {selectedHotel.Rooms?.length || 0} phòng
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
                    {selectedHotel.start_checkin || "--"} - {selectedHotel.end_checkin || "--"}
                  </p>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg">
                  <label className="font-semibold text-orange-900 block mb-2 flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Giờ trả phòng
                  </label>
                  <p className="text-orange-800 font-medium">
                    {selectedHotel.start_checkout || "--"} - {selectedHotel.end_checkout || "--"}
                  </p>
                </div>
              </div>

              {/* Utilities */}
              {selectedHotel.HotelUtilities && selectedHotel.HotelUtilities.length > 0 && (
                <div>
                  <label className="font-semibold text-gray-900 block mb-3">Tiện ích khách sạn</label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {selectedHotel.HotelUtilities.map((utility) => {
                      const IconComponent = utilityIcons[utility.icon?.toLowerCase()] || Coffee
                      return (
                        <div key={utility.id} className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <IconComponent className="h-4 w-4 text-blue-600" />
                          </div>
                          <span className="text-gray-700 font-medium">{utility.name}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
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
            <Button variant="destructive" onClick={confirmDeleteHotel} className="bg-red-600 hover:bg-red-700">
              <Trash2 className="mr-2 h-4 w-4" />
              Xóa khách sạn
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
