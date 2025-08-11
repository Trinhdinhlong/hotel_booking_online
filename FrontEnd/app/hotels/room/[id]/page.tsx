"use client"

import { use, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  MapPin,
  Users,
  Star,
  ChevronLeft,
  Zap,
  BadgeCheck,
  MessageSquare,
  Edit,
  Trash2,
  Send,
  Calendar,
  Clock,
  Loader2,
  CheckCircle,
  Coffee,
  Wifi,
  Car,
  Dumbbell,
  Waves,
  Heart,
  Share2,
  ArrowRight,
  Phone,
  Info,
  Bed,
} from "lucide-react"
import HeaderUser from "@/components/header-user"
import FooterBusiness from "@/components/footer_business"
import { useToast } from "@/hooks/use-toast"
import Cookies from "js-cookie"
import ImageWithAuth from "@/components/ImageWithAuth"

type ImageHotel = {
  id: number
  name: string
}

type HotelUtility = {
  id: number
  name: string
  type: string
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
  Hotel?: {
    id: number
    name: string
    address: string
  }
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
  create_at: string
  update_at: string
  average_rating: string
  ImageHotels: ImageHotel[]
  HotelUtilities: HotelUtility[]
  Rooms: Room[]
}

type Review = {
  id: number
  rating: number
  comment: string
  userid: number
  hotelid: number
  status: string
  created_at: string
  User?: {
    id: number
    name: string
    email: string
  }
}

// Utility icons mapping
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
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

function formatShortDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("vi-VN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

function getRandomColor() {
  const colors = [
    "bg-blue-100 text-blue-800",
    "bg-green-100 text-green-800",
    "bg-purple-100 text-purple-800",
    "bg-amber-100 text-amber-800",
    "bg-rose-100 text-rose-800",
    "bg-indigo-100 text-indigo-800",
  ]
  return colors[Math.floor(Math.random() * colors.length)]
}

export default function RoomDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const { toast } = useToast()
  const { id } = use(params)
  const [room, setRoom] = useState<Room | null>(null)
  const [hotel, setHotel] = useState<Hotel | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [reviewsLoading, setReviewsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [bookingLoading, setBookingLoading] = useState(false)
  const [bookingError, setBookingError] = useState<string | null>(null)
  const [roomQuantity, setRoomQuantity] = useState(1)
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [bookingDatesFromStorage, setBookingDatesFromStorage] = useState<{
    checkIn: string
    checkOut: string
  } | null>(null)
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [showSuccessDialog, setShowSuccessDialog] = useState(false)
  const [userid, setUserid] = useState<number | null>(null)
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [activeTab, setActiveTab] = useState("overview")
  const [isFavorite, setIsFavorite] = useState(false)

  // Review states
  const [showReviewDialog, setShowReviewDialog] = useState(false)
  const [editingReview, setEditingReview] = useState<Review | null>(null)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState("")
  const [reviewSubmitting, setReviewSubmitting] = useState(false)
  const [userReview, setUserReview] = useState<Review | null>(null)

  useEffect(() => {
    // Lấy thông tin đặt phòng từ localStorage
    const bookingData = localStorage.getItem("bookingData")
    if (bookingData) {
      try {
        const parsed = JSON.parse(bookingData)
        if (parsed.checkIn && parsed.checkOut) {
          setStartDate(parsed.checkIn)
          setEndDate(parsed.checkOut)
          setBookingDatesFromStorage({
            checkIn: parsed.checkIn,
            checkOut: parsed.checkOut,
          })
        }
      } catch (error) {
        console.error("Error parsing booking data from localStorage:", error)
      }
    }
  }, [])

  useEffect(() => {
    if (!id || isNaN(Number(id))) {
      setError("ID phòng không hợp lệ")
      setLoading(false)
      return
    }
    const fetchData = async () => {
      setLoading(true)
      setError(null)
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"
        const roomRes = await fetch(`${baseUrl}/public/rooms/${id}`)
        const roomData = await roomRes.json()
        if (roomData.status !== 200 || !roomData.data) {
          throw new Error(roomData.message || "Không tìm thấy thông tin phòng")
        }
        setRoom(roomData.data)
        const hotelId = roomData.data.hotelid
        
        // Gọi API lấy thông tin chi tiết khách sạn với tất cả ảnh
        const hotelRes = await fetch(`${baseUrl}/public/hotels/${hotelId}`)
        const hotelData = await hotelRes.json()
        if (hotelData.status !== 200 || !hotelData.data) {
          throw new Error(hotelData.message || "Không tìm thấy thông tin khách sạn")
        }
        setHotel({
          ...hotelData.data,
          HotelUtilities: hotelData.data.Utilities || [],
        })

        // Fetch reviews
        await fetchReviews(hotelId)
      } catch (err: any) {
        setError(err.message || "Có lỗi xảy ra")
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [id])

  const getToken = () => {
    return Cookies.get("token")
  }

  const fetchReviews = async (hotelId: number) => {
    setReviewsLoading(true)
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"
      const token = getToken()

      const headers: HeadersInit = {
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true",
      }

      if (token) {
        headers.Authorization = `Bearer ${token}`
      }

      // Fetch all reviews for the hotel (public endpoint)
      const res = await fetch(`${baseUrl}/public/hotels/${hotelId}/reviews`, {
        headers,
      })
      const data = await res.json()
      if (data.status === 200) {
        setReviews(data.data || [])
      }

      // Fetch user's reviews to check if they already reviewed this hotel
      if (token) {
        const userReviewsRes = await fetch(`${baseUrl}/user/reviews`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        })
        const userReviewsData = await userReviewsRes.json()
        console.log("User reviews data:", userReviewsData)
        if (userReviewsData.status === 200) {
          const userReviewForThisHotel = userReviewsData.data.reviews.find((review: any) => review.hotelid === hotelId)
          console.log("User review for this hotel:", userReviewForThisHotel)
          if (userReviewForThisHotel) {
            // Convert the user review to match the Review interface
            const convertedUserReview: Review = {
              id: userReviewForThisHotel.id,
              rating: userReviewForThisHotel.rating,
              comment: userReviewForThisHotel.comment,
              userid: userReviewForThisHotel.userid,
              hotelid: userReviewForThisHotel.hotelid,
              status: userReviewForThisHotel.status,
              created_at: userReviewForThisHotel.created_at,
              User: {
                id: userReviewForThisHotel.userid,
                name: "Bạn", // Since this is the current user
                email: "",
              },
            }
            setUserReview(convertedUserReview)

            // Also add this review to the reviews list if it's not already there
            setReviews((prevReviews) => {
              if (!Array.isArray(prevReviews)) {
                return [convertedUserReview]
              }
              const existingReview = prevReviews.find((r) => r.id === convertedUserReview.id)
              if (!existingReview) {
                return [convertedUserReview, ...prevReviews]
              }
              return prevReviews
            })
          } else {
            setUserReview(null)
          }
        }
      }
    } catch (err) {
      console.error("Error fetching reviews:", err)
    } finally {
      setReviewsLoading(false)
    }
  }

  // Get token and userId from JWT
  function getUserIdFromToken(token: string): number | null {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]))
      return payload?.id || payload?.userid || null
    } catch {
      return null
    }
  }

  useEffect(() => {
    const token = getToken()
    if (token) {
      const uid = getUserIdFromToken(token)
      setUserid(uid)

      // Kiểm tra xem người dùng đã đánh giá chưa
      if (uid && reviews.length > 0) {
        const userReviewFound = reviews.find((review) => review.userid === uid) || null
        setUserReview(userReviewFound)
      }
    }
  }, [reviews])

  const handleBooking = async () => {
    setBookingError(null)
    if (!startDate || !endDate) {
      setBookingError("Vui lòng chọn ngày nhận và ngày trả phòng")
      return
    }
    if (roomQuantity < 1) {
      setBookingError("Số lượng phòng phải lớn hơn 0")
      return
    }

    const token = getToken()
    if (!token) {
      setBookingError("Bạn cần đăng nhập để đặt phòng")
      return
    }

    const uid = getUserIdFromToken(token)
    if (!uid) {
      setBookingError("Không xác định được người dùng, vui lòng đăng nhập lại")
      return
    }

    setBookingLoading(true)
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"
      const res = await fetch(`${baseUrl}/user/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify({
          roomid: room?.id,
          roomquanlity: roomQuantity,
          start_date: startDate,
          end_date: endDate,
          userid: uid,
        }),
      })
      const data = await res.json()
      if (data.status === 201) {
        setShowConfirmDialog(false)
        setShowSuccessDialog(true)
      } else {
        setBookingError(data.message || "Đặt phòng thất bại")
      }
    } catch (err: any) {
      setBookingError(err.message || "Đặt phòng thất bại. Vui lòng thử lại")
    } finally {
      setBookingLoading(false)
    }
  }

  const handleReviewSubmit = async () => {
    if (!hotel || !userid) return

    const token = getToken()
    if (!token) {
      toast({
        title: "Lỗi",
        description: "Bạn cần đăng nhập để đánh giá",
        variant: "destructive",
      })
      return
    }

    if (!reviewComment.trim()) {
      toast({
        title: "Lỗi",
        description: "Vui lòng nhập nội dung đánh giá",
        variant: "destructive",
      })
      return
    }

    setReviewSubmitting(true)
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"
      const url = editingReview
        ? `${baseUrl}/user/reviews/${editingReview.id}`
        : `${baseUrl}/user/hotels/${hotel.id}/reviews`

      const method = editingReview ? "PUT" : "POST"

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify({
          rating: reviewRating,
          comment: reviewComment.trim(),
        }),
      })

      const data = await res.json()
      if (data.status === 200 || data.status === 201) {
        toast({
          title: "Thành công",
          description: editingReview ? "Cập nhật đánh giá thành công" : "Thêm đánh giá thành công",
        })
        setShowReviewDialog(false)
        setEditingReview(null)
        setReviewComment("")
        setReviewRating(5)
        await fetchReviews(hotel.id)
      } else {
        throw new Error(data.message || "Có lỗi xảy ra")
      }
    } catch (err: any) {
      toast({
        title: "Lỗi",
        description: err.message || "Không thể gửi đánh giá",
        variant: "destructive",
      })
    } finally {
      setReviewSubmitting(false)
    }
  }

  const handleDeleteReview = async (reviewId: number) => {
    const token = getToken()
    if (!token) return

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"
      const res = await fetch(`${baseUrl}/user/reviews/${reviewId}`, {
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
          description: "Xóa đánh giá thành công",
        })
        if (hotel) {
          await fetchReviews(hotel.id)
          setUserReview(null)
        }
      } else {
        throw new Error(data.message || "Có lỗi xảy ra")
      }
    } catch (err: any) {
      toast({
        title: "Lỗi",
        description: err.message || "Không thể xóa đánh giá",
        variant: "destructive",
      })
    } finally {
      setReviewSubmitting(false)
    }
  }

  const openReviewDialog = (review?: Review) => {
    if (review) {
      setEditingReview(review)
      setReviewRating(review.rating)
      setReviewComment(review.comment)
    } else {
      setEditingReview(null)
      setReviewRating(5)
      setReviewComment("")
    }
    setShowReviewDialog(true)
  }

  const renderStars = (rating: number, interactive = false, onRatingChange?: (rating: number) => void) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-5 w-5 ${
              star <= rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"
            } ${interactive ? "cursor-pointer hover:text-yellow-400" : ""}`}
            onClick={() => interactive && onRatingChange?.(star)}
          />
        ))}
      </div>
    )
  }

  // Calculate nights
  const calculateNights = () => {
    if (!startDate || !endDate) return 0
    const start = new Date(startDate)
    const end = new Date(endDate)
    const diffTime = Math.abs(end.getTime() - start.getTime())
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  }

  // Calculate total price
  const calculateTotalPrice = () => {
    if (!room?.price || !startDate || !endDate) return 0
    const nights = calculateNights()
    return Number(room.price) * nights * roomQuantity
  }

  // Image names from hotel
  const imageNames = hotel?.ImageHotels?.map((i) => i.name) || []

  if (loading)
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <HeaderUser />
        <main className="container mx-auto px-4 py-12 max-w-7xl">
          <div className="flex flex-col gap-8">
            <div className="flex items-center gap-4">
              <Skeleton className="h-10 w-32" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <Skeleton className="h-96 w-full rounded-2xl" />
                <div className="flex gap-4 mt-4">
                  <Skeleton className="h-20 w-20 rounded-lg" />
                  <Skeleton className="h-20 w-20 rounded-lg" />
                  <Skeleton className="h-20 w-20 rounded-lg" />
                </div>
                <Skeleton className="h-12 w-3/4 mt-8" />
                <Skeleton className="h-6 w-1/2 mt-4" />
                <div className="mt-6 space-y-4">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              </div>
              <div>
                <Skeleton className="h-96 w-full rounded-2xl" />
              </div>
            </div>
          </div>
        </main>
      </div>
    )
  if (error) return <div className="p-10 text-center text-red-600">{error}</div>
  if (!room || !hotel) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <HeaderUser />
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Back btn */}
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            className="flex items-center gap-2 text-gray-600 hover:bg-blue-50 hover:text-blue-700 transition group"
            onClick={() => router.back()}
          >
            <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            Quay lại
          </Button>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              className={`rounded-full ${isFavorite ? "text-red-500 bg-red-50 border-red-200" : ""}`}
              onClick={() => setIsFavorite(!isFavorite)}
            >
              <Heart className={`h-5 w-5 ${isFavorite ? "fill-red-500" : ""}`} />
            </Button>
            <Button variant="outline" size="icon" className="rounded-full">
              <Share2 className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Main content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left column - Room details */}
          <div className="lg:col-span-2 space-y-8">
            {/* Room title and basic info */}
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-3">
                {room.name}
              </h1>
              <div className="flex items-center gap-2 mb-4">
                <Badge className="bg-blue-100 text-blue-800 border-blue-200 px-3 py-1">{hotel.name}</Badge>
                <div className="flex items-center gap-1 text-yellow-500">
                  <Star className="h-4 w-4 fill-yellow-500" />
                  <span className="font-semibold">{hotel.average_rating || "N/A"}</span>
                </div>
                <span className="text-gray-400">•</span>
                <div className="flex items-center gap-1 text-gray-600">
                  <MessageSquare className="h-4 w-4" />
                  <span>{reviews.length} đánh giá</span>
                </div>
              </div>
              <div className="flex items-center gap-3 text-gray-600 mb-3">
                <MapPin className="h-5 w-5 text-blue-500" />
                <span className="font-medium text-base">{hotel.address}</span>
                <Badge variant="outline" className="flex items-center gap-1 ml-2">
                  <BadgeCheck className="w-3 h-3 text-green-500" />
                  <span className="text-xs">Đã xác thực</span>
                </Badge>
              </div>
            </div>

            {/* Image gallery */}
            <div className="relative rounded-2xl overflow-hidden shadow-xl bg-white">
              <div className="relative w-full h-[500px] bg-gray-100">
                {imageNames.length > 0 ? (
                  <ImageWithAuth
                    imageName={imageNames[activeImageIndex]}
                    alt={hotel.name}
                    className="object-cover w-full h-full transition-all duration-500"
                    fallbackSrc="/placeholder.svg?height=500&width=800&text=No+Image"
                  />
                ) : (
                  <ImageWithAuth
                    imageName={undefined}
                    alt="No images"
                    className="object-cover w-full h-full"
                    fallbackSrc="/placeholder.svg?height=500&width=800&text=No+Image"
                  />
                )}

                {/* Price badge */}
                <div className="absolute top-5 right-5 bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2 rounded-full shadow-lg flex items-center gap-2 z-10">
                  <span className="text-xl font-bold text-white">{formatPrice(room.price)}</span>
                  <span className="text-blue-100 text-sm">/đêm</span>
                </div>
              </div>

              {/* Thumbnail gallery */}
              {imageNames.length > 1 && (
                <div className="flex gap-2 p-4 bg-white">
                  {imageNames.map((imageName, idx) => (
                    <div
                      key={idx}
                      className={`relative cursor-pointer rounded-lg overflow-hidden ${activeImageIndex === idx ? "ring-2 ring-blue-500" : ""}`}
                      onClick={() => setActiveImageIndex(idx)}
                    >
                      <ImageWithAuth
                        imageName={imageName}
                        alt={`Ảnh ${idx + 1}`}
                        className="w-24 h-16 object-cover hover:opacity-90 transition-opacity"
                        fallbackSrc="/placeholder.svg?height=80&width=80&text=Image"
                      />
                      {activeImageIndex === idx && <div className="absolute inset-0 bg-blue-500/20"></div>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Tabs for room details */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-6 bg-white/80 backdrop-blur-sm border-0 shadow-lg h-14">
                <TabsTrigger
                  value="overview"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg h-12 text-base font-medium"
                >
                  <Info className="h-4 w-4 mr-2" />
                  Tổng quan
                </TabsTrigger>
                <TabsTrigger
                  value="amenities"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg h-12 text-base font-medium"
                >
                  <Zap className="h-4 w-4 mr-2" />
                  Tiện ích
                </TabsTrigger>
                <TabsTrigger
                  value="reviews"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg h-12 text-base font-medium"
                >
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Đánh giá ({reviews.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <Card className="border-0 shadow-lg bg-white/90 backdrop-blur-sm">
                  <CardContent className="p-6">
                    <h3 className="text-2xl font-bold text-gray-900 mb-4">Thông tin phòng</h3>
                    <div className="prose max-w-none text-gray-700 text-lg leading-relaxed">
                      {hotel.description || (
                        <p>
                          Phòng {room.name} tại {hotel.name} là lựa chọn lý tưởng cho kỳ nghỉ của bạn. Với không gian
                          thoáng đãng, tiện nghi hiện đại và vị trí thuận lợi, phòng này đáp ứng mọi nhu cầu của bạn
                          trong suốt thời gian lưu trú.
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                      <div className="bg-blue-50 p-5 rounded-xl border border-blue-100">
                        <h4 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
                          <Users className="h-5 w-5 text-blue-600" />
                          Sức chứa
                        </h4>
                        <p className="text-gray-700">
                          Tối đa <span className="font-bold">{room.qualitypeople}</span> người
                        </p>
                      </div>

                      <div className="bg-emerald-50 p-5 rounded-xl border border-emerald-100">
                        <h4 className="font-semibold text-emerald-800 mb-3 flex items-center gap-2">
                          <Clock className="h-5 w-5 text-emerald-600" />
                          Giờ nhận/trả phòng
                        </h4>
                        <div className="grid grid-cols-2 gap-2 text-gray-700">
                          <div>
                            Nhận phòng:{" "}
                            <span className="font-bold">
                              {hotel.start_checkin} - {hotel.end_checkin}
                            </span>
                          </div>
                          <div>
                            Trả phòng:{" "}
                            <span className="font-bold">
                              {hotel.start_checkout} - {hotel.end_checkout}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Other rooms */}
                <Card className="border-0 shadow-lg bg-white/90 backdrop-blur-sm">
                  <CardContent className="p-6">
                    <h3 className="text-2xl font-bold text-gray-900 mb-4">Các phòng khác tại khách sạn</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {hotel.Rooms.filter((r) => r.id !== room.id).length > 0 ? (
                        hotel.Rooms.filter((r) => r.id !== room.id).map((r) => (
                          <Card
                            key={r.id}
                            className="hover:shadow-xl transition-shadow border border-gray-100 rounded-xl overflow-hidden group cursor-pointer"
                            onClick={() => router.replace(`/hotels/room/${r.id}`)}
                          >
                            <div className="flex items-center">
                              <div className="w-24 h-24 bg-gradient-to-r from-blue-100 to-indigo-100 flex items-center justify-center">
                                <Bed className="h-8 w-8 text-blue-500" />
                              </div>
                              <CardContent className="p-4 flex-1">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <h4 className="font-semibold text-gray-900">{r.name}</h4>
                                    <div className="flex items-center gap-2 text-gray-600 text-sm">
                                      <Users className="h-4 w-4" /> {r.qualitypeople} người
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <div className="font-bold text-blue-600">{formatPrice(r.price)}</div>
                                    <div className="text-xs text-gray-500">/đêm</div>
                                  </div>
                                </div>
                                <div className="mt-2 flex justify-end">
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="text-blue-600 group-hover:bg-blue-50 p-0 h-8"
                                  >
                                    Xem chi tiết
                                    <ArrowRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                  </Button>
                                </div>
                              </CardContent>
                            </div>
                          </Card>
                        ))
                      ) : (
                        <div className="col-span-2 text-center py-8 text-gray-500">
                          Không có phòng khác tại khách sạn này.
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="amenities" className="space-y-6">
                <Card className="border-0 shadow-lg bg-white/90 backdrop-blur-sm">
                  <CardContent className="p-6">
                    <h3 className="text-2xl font-bold text-gray-900 mb-6">Tiện ích khách sạn</h3>

                    {hotel.HotelUtilities && hotel.HotelUtilities.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {hotel.HotelUtilities.map((utility) => {
                          const IconComponent = utilityIcons[utility.icon?.toLowerCase()] || Coffee
                          return (
                            <div
                              key={utility.id}
                              className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100"
                            >
                              <div className="p-3 bg-white rounded-lg shadow-sm">
                                <IconComponent className="h-6 w-6 text-blue-600" />
                              </div>
                              <span className="font-medium text-gray-800">{utility.name}</span>
                            </div>
                          )
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-xl">
                        <Coffee className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                        <p>Chưa có thông tin về tiện ích khách sạn</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="reviews" className="space-y-6">
                <Card className="border-0 shadow-lg bg-white/90 backdrop-blur-sm">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-2xl font-bold text-gray-900">Đánh giá từ khách hàng</h3>
                      {userid && !userReview ? (
                        <Button
                          onClick={() => openReviewDialog()}
                          className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                        >
                          <MessageSquare className="h-4 w-4 mr-2" />
                          Viết đánh giá
                        </Button>
                      ) : userid && userReview ? (
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openReviewDialog(userReview)}
                            className="border-blue-200 hover:bg-blue-50 text-blue-700"
                          >
                            <Edit className="h-4 w-4 mr-1" />
                            Chỉnh sửa đánh giá
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteReview(userReview.id)}
                            className="border-red-200 hover:bg-red-50 text-red-600"
                          >
                            <Trash2 className="h-4 w-4 mr-1" />
                            Xóa
                          </Button>
                        </div>
                      ) : null}
                    </div>

                    {reviewsLoading ? (
                      <div className="flex items-center justify-center py-12">
                        <div className="relative">
                          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                          <div className="absolute inset-0 h-8 w-8 bg-blue-600 rounded-full animate-ping opacity-20"></div>
                        </div>
                        <span className="ml-3 text-blue-700 font-medium">Đang tải đánh giá...</span>
                      </div>
                    ) : reviews.length > 0 ? (
                      <div className="space-y-6">
                        {/* Rating summary */}
                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-100 mb-8">
                          <div className="flex flex-col md:flex-row items-center gap-6">
                            <div className="text-center md:border-r md:border-blue-200 md:pr-6">
                              <div className="text-5xl font-bold text-blue-700">{hotel.average_rating || "N/A"}</div>
                              <div className="mt-2">{renderStars(Number(hotel.average_rating) || 0)}</div>
                              <div className="text-sm text-gray-600 mt-1">{reviews.length} đánh giá</div>
                            </div>
                            <div className="flex-1 w-full">
                              <div className="space-y-2">
                                {[5, 4, 3, 2, 1].map((star) => {
                                  const count = reviews.filter((r) => Math.round(r.rating) === star).length
                                  const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0
                                  return (
                                    <div key={star} className="flex items-center gap-3">
                                      <div className="flex items-center gap-1 w-16">
                                        <span className="font-medium">{star}</span>
                                        <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                                      </div>
                                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                                        <div
                                          className="h-full bg-yellow-400 rounded-full"
                                          style={{ width: `${percentage}%` }}
                                        ></div>
                                      </div>
                                      <div className="w-12 text-sm text-gray-600">{count}</div>
                                    </div>
                                  )
                                })}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Reviews list */}
                        <div className="space-y-6">
                          {reviews.map((review) => (
                            <div
                              key={review.id}
                              className={`border-b border-gray-100 pb-6 last:border-b-0 ${review.userid === userid ? "bg-blue-50/50 p-4 rounded-xl border border-blue-100" : ""}`}
                            >
                              <div className="flex items-start gap-4">
                                <Avatar className="w-12 h-12">
                                  <AvatarImage src="/placeholder.svg" />
                                  <AvatarFallback className={`${getRandomColor()} font-semibold`}>
                                    {getInitials(review.User?.name || "User")}
                                  </AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                  <div className="flex items-center justify-between mb-2">
                                    <div>
                                      <h4 className="font-semibold text-gray-800">
                                        {review.User?.name || "Người dùng ẩn danh"}
                                        {review.userid === userid && (
                                          <Badge className="ml-2 bg-blue-100 text-blue-800 border-blue-200">Bạn</Badge>
                                        )}
                                      </h4>
                                      <div className="flex items-center gap-3 mt-1">
                                        {renderStars(review.rating)}
                                        <span className="text-sm text-gray-500">{formatDate(review.created_at)}</span>
                                      </div>
                                    </div>
                                    {userid === review.userid && (
                                      <div className="flex gap-2">
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          onClick={() => openReviewDialog(review)}
                                          className="border-blue-200 hover:bg-blue-50 text-blue-700"
                                        >
                                          <Edit className="w-4 h-4" />
                                        </Button>
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          onClick={() => handleDeleteReview(review.id)}
                                          className="border-red-200 hover:bg-red-50 text-red-600"
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </Button>
                                      </div>
                                    )}
                                  </div>
                                  <p className="text-gray-700 leading-relaxed">{review.comment}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-12 bg-gray-50 rounded-xl">
                        <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                        <h4 className="text-xl font-semibold text-gray-700 mb-2">Chưa có đánh giá nào</h4>
                        <p className="text-gray-500 mb-6">Hãy là người đầu tiên đánh giá khách sạn này</p>
                        {userid && (
                          <Button
                            onClick={() => openReviewDialog()}
                            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6"
                          >
                            <MessageSquare className="h-4 w-4 mr-2" />
                            Viết đánh giá đầu tiên
                          </Button>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right column - Booking form */}
          <div className="space-y-6">
            {/* Booking card */}
            <Card className="border-0 shadow-xl bg-white/90 backdrop-blur-sm sticky top-4">
              <CardContent className="p-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">Đặt phòng</h3>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="price" className="text-sm font-medium text-gray-700">
                      Giá phòng
                    </Label>
                    <div className="mt-1 flex items-baseline">
                      <span className="text-3xl font-bold text-blue-600">{formatPrice(room.price)}</span>
                      <span className="text-gray-500 ml-2">/đêm</span>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="roomQuantity" className="text-sm font-medium text-gray-700">
                      Số lượng phòng
                    </Label>
                    <input
                      type="number"
                      id="roomQuantity"
                      min={1}
                      max={10}
                      value={roomQuantity}
                      onChange={(e) => setRoomQuantity(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg px-3 py-2 text-gray-900 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <Label htmlFor="startDate" className="text-sm font-medium text-gray-700">
                      Ngày nhận phòng
                    </Label>
                    <div className="mt-1 relative">
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <div className="w-full rounded-lg pl-10 px-3 py-2 text-gray-900 border border-gray-200 bg-gray-50 cursor-not-allowed">
                        {startDate ? formatShortDate(startDate) : "Chưa chọn ngày"}
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="endDate" className="text-sm font-medium text-gray-700">
                      Ngày trả phòng
                    </Label>
                    <div className="mt-1 relative">
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <div className="w-full rounded-lg pl-10 px-3 py-2 text-gray-900 border border-gray-200 bg-gray-50 cursor-not-allowed">
                        {endDate ? formatShortDate(endDate) : "Chưa chọn ngày"}
                      </div>
                    </div>
                  </div>

                  {!bookingDatesFromStorage && (
                    <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg text-sm">
                      <div className="flex items-center gap-2 text-amber-800">
                        <Calendar className="h-4 w-4" />
                        <span className="font-medium">Thông tin đặt phòng</span>
                      </div>
                      <div className="text-amber-700 mt-1">
                        Vui lòng tìm kiếm phòng từ trang chủ để có thông tin ngày nhận và trả phòng.
                      </div>
                    </div>
                  )}

                  {startDate && endDate && (
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                      <div className="flex justify-between items-center text-sm text-gray-600 mb-2">
                        <span>
                          {formatPrice(room.price)} x {calculateNights()} đêm x {roomQuantity} phòng
                        </span>
                        <span>{formatPrice((Number(room.price) * calculateNights() * roomQuantity).toString())}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm text-gray-600 mb-2">
                        <span>Phí dịch vụ</span>
                        <span>0 đ</span>
                      </div>
                      <div className="border-t border-blue-200 my-2 pt-2 flex justify-between items-center font-bold">
                        <span>Tổng tiền</span>
                        <span className="text-blue-700">{formatPrice(calculateTotalPrice().toString())}</span>
                      </div>
                    </div>
                  )}

                  {bookingError && (
                    <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-sm">
                      {bookingError}
                    </div>
                  )}

                  <Button
                    className="w-full py-6 rounded-xl font-bold text-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl transition-all"
                    disabled={bookingLoading || !startDate || !endDate}
                    onClick={() => setShowConfirmDialog(true)}
                  >
                    {bookingLoading ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Đang xử lý...
                      </>
                    ) : (
                      <>Đặt phòng ngay</>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Hotel contact */}
            <Card className="border-0 shadow-lg bg-white/90 backdrop-blur-sm">
              <CardContent className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Liên hệ khách sạn</h3>
                <div className="space-y-3">
                  <Button variant="outline" className="w-full justify-start">
                    <Phone className="h-4 w-4 mr-2" />
                    Gọi điện thoại
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Nhắn tin
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <FooterBusiness />

      {/* Dialog xác nhận đặt phòng */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Xác nhận đặt phòng</DialogTitle>
            <DialogDescription className="text-gray-600">
              Vui lòng kiểm tra lại thông tin đặt phòng trước khi xác nhận
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-semibold text-gray-900 mb-3">{room.name}</h4>
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>Khách sạn:</span>
                  <span className="font-medium">{hotel.name}</span>
                </div>
                <div className="flex justify-between">
                  <span>Số phòng:</span>
                  <span className="font-medium">{roomQuantity} phòng</span>
                </div>
                <div className="flex justify-between">
                  <span>Nhận phòng:</span>
                  <span className="font-medium">{formatShortDate(startDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Trả phòng:</span>
                  <span className="font-medium">{formatShortDate(endDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Số đêm:</span>
                  <span className="font-medium">{calculateNights()} đêm</span>
                </div>
                <div className="border-t pt-2 flex justify-between font-bold text-blue-700">
                  <span>Tổng tiền:</span>
                  <span>{formatPrice(calculateTotalPrice().toString())}</span>
                </div>
              </div>
            </div>
          </div>

          {bookingError && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-sm">{bookingError}</div>
          )}

          <DialogFooter className="gap-3">
            <Button variant="outline" onClick={() => setShowConfirmDialog(false)}>
              Hủy bỏ
            </Button>
            <Button
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
              disabled={bookingLoading}
              onClick={handleBooking}
            >
              {bookingLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Đang xử lý...
                </>
              ) : (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Xác nhận đặt phòng
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog thành công */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center text-xl font-bold text-green-700">
              <div className="flex items-center justify-center mb-2">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              </div>
              Đặt phòng thành công!
            </DialogTitle>
            <DialogDescription className="text-center text-gray-600">
              Cảm ơn bạn đã đặt phòng. Chúng tôi sẽ liên hệ với bạn sớm nhất để xác nhận thông tin.
            </DialogDescription>
          </DialogHeader>

          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <div className="text-sm text-green-800 space-y-1">
              <div className="flex justify-between">
                <span>Mã đặt phòng:</span>
                <span className="font-bold">#BK{Date.now().toString().slice(-6)}</span>
              </div>
              <div className="flex justify-between">
                <span>Trạng thái:</span>
                <span className="font-bold">Chờ xác nhận</span>
              </div>
            </div>
          </div>

          <DialogFooter className="flex-col gap-3">
            <Button
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
              onClick={() => {
                setShowSuccessDialog(false)
                if (userid) router.push(`/user/booking-history`)
              }}
            >
              Xem lịch sử đặt phòng
            </Button>
            <Button variant="outline" className="w-full" onClick={() => setShowSuccessDialog(false)}>
              Tiếp tục khám phá
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Review Dialog */}
      <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              {editingReview ? "Chỉnh sửa đánh giá" : "Viết đánh giá"}
            </DialogTitle>
            <DialogDescription>Chia sẻ trải nghiệm của bạn về khách sạn {hotel?.name}</DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            <div>
              <Label className="text-sm font-medium text-gray-700 mb-3 block">Đánh giá của bạn</Label>
              <div className="flex items-center gap-2">
                {renderStars(reviewRating, true, setReviewRating)}
                <span className="ml-2 text-sm text-gray-600">
                  {reviewRating === 1 && "Rất tệ"}
                  {reviewRating === 2 && "Tệ"}
                  {reviewRating === 3 && "Bình thường"}
                  {reviewRating === 4 && "Tốt"}
                  {reviewRating === 5 && "Rất tốt"}
                </span>
              </div>
            </div>

            <div>
              <Label htmlFor="comment" className="text-sm font-medium text-gray-700">
                Nhận xét chi tiết
              </Label>
              <Textarea
                id="comment"
                placeholder="Chia sẻ trải nghiệm của bạn về khách sạn này..."
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                className="mt-2 min-h-[120px] resize-none"
                maxLength={500}
              />
              <div className="text-xs text-gray-500 mt-1 text-right">{reviewComment.length}/500 ký tự</div>
            </div>
          </div>

          <DialogFooter className="gap-3">
            <Button variant="outline" onClick={() => setShowReviewDialog(false)} disabled={reviewSubmitting}>
              Hủy bỏ
            </Button>
            <Button
              onClick={handleReviewSubmit}
              disabled={reviewSubmitting || !reviewComment.trim()}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
            >
              {reviewSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Đang gửi...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  {editingReview ? "Cập nhật đánh giá" : "Gửi đánh giá"}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
