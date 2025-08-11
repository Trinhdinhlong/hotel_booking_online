"use client"

import type React from "react"
import type { FC } from "react"
import { useState, useEffect, useCallback, useMemo } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowRight, Calendar, ChevronRight, HotelIcon, MapPin, Search, Star, Users, Loader2 } from "lucide-react"
import Link from "next/link"
import FeaturedRooms from "@/components/FeaturedRooms"
import RoomSearch from "@/components/room-search"
import FooterBusiness from "@/components/footer_business"
import HeaderUser from "@/components/header-user"
import ImageWithAuth from "@/components/ImageWithAuth"

// Types
interface HotelType {
  id: string
  name: string
  address: string
  rating?: number
  price?: number
  ImageHotels?: Array<{ name: string; url?: string }>
  images?: Array<{ name: string; url?: string }>
  image?: string
  average_rating?: string
  total_reviews?: number
}

interface SearchData {
  location: string
  checkIn: string
  checkOut: string
  guests: string
}

interface DateErrors {
  checkIn?: string
  checkOut?: string
}

interface ApiResponse {
  status: number
  data: {
    hotels: HotelType[]
    pagination: {
      pages: number
    }
  }
}

// Constants
const INITIAL_SEARCH_DATA: SearchData = {
  location: "",
  checkIn: "",
  checkOut: "",
  guests: "2",
}

const DESTINATIONS = [
  {
    id : 1,
    title: "Chi Lăng Sao Đỏ",
    description: "Vẻ đẹp thiên nhiên, di sản văn hóa và trải nghiệm nghỉ dưỡng tuyệt vời.",
    image: "/list-5-dia-diem-du-lich-chi-linh-hai-duong-duoc-ua-chuong-202305240709513119.jpg?height=400&width=800&text=Chi+Linh+Sao+Do",
    link: "/blog/chi-linh-sao-do",
  },
  {
    id : 2,
    title: "Hải Dương",
    description: "Khám phá làng nghề truyền thống, di tích lịch sử và đặc sản nổi tiếng.",
    image: "/du-lich-hai-duong-1-0911.jpg?height=400&width=800&text=Hai+Duong",
    link: "/blog/hai-duong",
  },
  {
    id : 3,
    title: "Hà Nội",
    description: "Trải nghiệm thủ đô nghìn năm tuổi với ẩm thực và phố cổ đặc sắc.",
    image: "/chua-tran-quoc-ha-noi-1.jpg?height=400&width=800&text=Ha+Noi",
    link: "/blog/ha-noi",
  },
  {
    id : 4,
    title: "TP. Hồ Chí Minh",
    description: "Thành phố năng động, hiện đại với nền ẩm thực đa dạng và nhịp sống sôi động.",
    image: "/Nha-hat-lon-TPHCM_1660295324.jpg?height=400&width=800&text=Ho+Chi+Minh",
    link: "/blog/ho-chi-minh",
  },
]

// Custom hooks
const useAuth = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [hasToken, setHasToken] = useState(false)

  useEffect(() => {
    // Kiểm tra window trước khi sử dụng document
    if (typeof window === 'undefined') {
      return
    }

    const token = document.cookie
      .split("; ")
      .find((row) => row.startsWith("token="))
    setHasToken(!!token)
    
    const checkAuth = () => {
      setIsLoggedIn(document.cookie.includes("token="))
    }
    checkAuth()
  }, [])

  return { isLoggedIn, hasToken }
}

const useHotels = (page: number, limit: number, location: string, showRoomResults: boolean) => {
  const [hotels, setHotels] = useState<HotelType[]>([])
  const [loading, setLoading] = useState(true)
  const [totalPages, setTotalPages] = useState(1)
  const [error, setError] = useState<string | null>(null)

  const fetchHotels = useCallback(async () => {
    if (showRoomResults) return

    console.log('Fetching hotels with params:', { page, limit, location, showRoomResults })
    setLoading(true)
    setError(null)

    try {
      let url = `${process.env.NEXT_PUBLIC_API_URL}/public/hotels?page=${page}&limit=${limit}`
      if (location && location.trim()) {
        // Thử nhiều parameter khác nhau để tìm kiếm
        url += `&address=${encodeURIComponent(location.trim())}`
        // Nếu không có kết quả, có thể thử thêm parameter name
        // url += `&name=${encodeURIComponent(location.trim())}`
      }

      console.log('Homepage: Fetching hotels for location:', location)
      console.log('Homepage: API URL:', url)

      const res = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
      })

      console.log('API Response status:', res.status)

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }

      const data: ApiResponse = await res.json()
      console.log('Homepage: API Response data:', data)

      if (data.status === 200) {
        console.log('Homepage: Hotels found:', data.data.hotels?.length || 0)
        console.log('Homepage: Hotels data:', data.data.hotels)
        setHotels(data.data.hotels || [])
        setTotalPages(data.data.pagination?.pages || 1)
      } else {
        console.log('Homepage: API returned error status:', data.status)
        setHotels([])
        setError("Không tìm thấy khách sạn.")
      }
    } catch (err) {
      console.error("Error fetching hotels:", err)
      setHotels([])
      setError("Không thể tải danh sách khách sạn.")
    } finally {
      setLoading(false)
    }
  }, [page, limit, location, showRoomResults])

  useEffect(() => {
    fetchHotels()
  }, [fetchHotels])

  return { hotels, loading, totalPages, error, refetch: fetchHotels }
}

// Utility functions
const validateDates = (checkIn: string, checkOut: string): DateErrors => {
  const errors: DateErrors = {}

  if (checkIn && checkOut) {
    const checkInDate = new Date(checkIn)
    const checkOutDate = new Date(checkOut)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (checkInDate < today) {
      errors.checkIn = "Ngày nhận phòng không thể là ngày trong quá khứ"
    }

    if (checkInDate >= checkOutDate) {
      errors.checkIn = "Ngày nhận phòng phải nhỏ hơn ngày trả phòng"
      errors.checkOut = "Ngày trả phòng phải lớn hơn ngày nhận phòng"
    }
  }

  return errors
}

const formatDateForAPI = (dateString: string): string => {
  const date = new Date(dateString)
  const day = String(date.getDate()).padStart(2, "0")
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const year = date.getFullYear()
  return `${day}-${month}-${year}`
}

// Get default dates (today and tomorrow)
const getDefaultDates = () => {
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)
  const dayAfterTomorrow = new Date(today)
  dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2)

  return {
    checkIn: tomorrow.toISOString().split("T")[0],
    checkOut: dayAfterTomorrow.toISOString().split("T")[0],
  }
}

// Components
const SearchForm: FC<{
  searchData: SearchData
  onInputChange: (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => void
  onSubmit: (e: React.FormEvent) => void
  dateErrors: DateErrors
  isLoading: boolean
}> = ({ searchData, onInputChange, onSubmit, dateErrors, isLoading }) => (
  <form onSubmit={onSubmit} className="bg-white rounded-xl shadow-2xl p-4">
    <div className="flex flex-col md:flex-row items-center gap-2">
      {/* Location Input */}
      <div className="relative flex-1 w-full">
        <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
        <Input
          type="text"
          placeholder="Nhập địa điểm (ví dụ: Chi Linh Sao Đỏ)"
          name="location"
          value={searchData.location}
          onChange={onInputChange}
          className="pl-10 h-12 w-full text-gray-800 placeholder-gray-400"
        />
      </div>

      {/* Check-in Date */}
      <div className="relative flex-1 w-full">
        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
        <Input
          type="date"
          name="checkIn"
          value={searchData.checkIn}
          onChange={onInputChange}
          min={new Date().toISOString().split("T")[0]}
          className={`pl-10 h-12 w-full text-gray-800 placeholder-gray-400 ${
            dateErrors.checkIn ? "border-red-500" : ""
          }`}
          aria-label="Ngày nhận phòng"
        />
        {!searchData.checkIn && (
          <div className="absolute inset-0 flex items-center pointer-events-none">
            <span className="ml-10 text-gray-400">Ngày nhận phòng</span>
          </div>
        )}
        {dateErrors.checkIn && <div className="text-red-500 text-xs mt-1 ml-2">{dateErrors.checkIn}</div>}
      </div>

      {/* Check-out Date */}
      <div className="relative flex-1 w-full">
        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
        <Input
          type="date"
          name="checkOut"
          value={searchData.checkOut}
          onChange={onInputChange}
          min={searchData.checkIn || new Date().toISOString().split("T")[0]}
          className={`pl-10 h-12 w-full text-gray-800 placeholder-gray-400 ${
            dateErrors.checkOut ? "border-red-500" : ""
          }`}
          aria-label="Ngày trả phòng"
        />
        {!searchData.checkOut && (
          <div className="absolute inset-0 flex items-center pointer-events-none">
            <span className="ml-10 text-gray-400">Ngày trả phòng</span>
          </div>
        )}
        {dateErrors.checkOut && <div className="text-red-500 text-xs mt-1 ml-2">{dateErrors.checkOut}</div>}
      </div>

      {/* Guests Input */}
      <div className="relative flex-1 w-full">
        <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
        <Input
          type="number"
          placeholder="Số người"
          name="guests"
          min="1"
          max="10"
          value={searchData.guests}
          onChange={onInputChange}
          className="pl-10 h-12 w-full text-gray-800 placeholder-gray-400"
        />
      </div>

      {/* Search Button */}
      <Button
        type="submit"
        disabled={isLoading}
        className="h-12 px-6 bg-teal-600 hover:bg-teal-700 text-white font-medium flex items-center whitespace-nowrap disabled:opacity-50"
      >
        {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Search className="mr-2 h-5 w-5" />}
        {isLoading ? "Đang tìm..." : "Tìm kiếm"}
      </Button>
    </div>
  </form>
)

const HotelCard: FC<{
  hotel: HotelType
  onBookClick: (hotelId: string, hotelAddress: string) => void
}> = ({ hotel, onBookClick }) => {
  // Lấy image name từ nhiều cấu trúc khác nhau
  const getImageName = (hotel: HotelType): string | undefined => {
    // Thử các cấu trúc khác nhau
    if (hotel.ImageHotels?.[0]?.name) {
      return hotel.ImageHotels[0].name
    }
    if (hotel.ImageHotels?.[0]?.url) {
      return hotel.ImageHotels[0].url
    }
    if (hotel.images?.[0]?.name) {
      return hotel.images[0].name
    }
    if (hotel.images?.[0]?.url) {
      return hotel.images[0].url
    }
    if (hotel.image) {
      return hotel.image
    }
    return undefined
  }

  const imageName = getImageName(hotel)

  return (
    <Link href={`/hotels/${hotel.id}`}>
      <Card className="overflow-hidden h-full hover:shadow-lg transition-shadow group">
        <div className="relative h-48">
          <ImageWithAuth
            imageName={imageName}
            alt={hotel.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            fallbackSrc="/placeholder.svg?height=300&width=400&text=Hotel+Image"
          />
          {hotel.average_rating && parseFloat(hotel.average_rating) > 0 && (
            <div className="absolute top-3 right-3 bg-white rounded-full px-2 py-1 flex items-center shadow-md">
              <Star className="h-4 w-4 text-yellow-400 fill-yellow-400 mr-1" />
              <span className="text-sm font-bold">{parseFloat(hotel.average_rating).toFixed(1)}</span>
            </div>
          )}
        </div>
        <CardContent className="p-5">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="text-lg font-bold mb-1 text-gray-800 group-hover:text-teal-600 transition-colors line-clamp-2">
                {hotel.name || "Unknown Hotel"}
              </h3>
              <p className="text-gray-600 mb-2 flex items-center">
                <MapPin className="h-4 w-4 mr-1 flex-shrink-0" />
                <span className="line-clamp-1">{hotel.address || "Unknown Address"}</span>
              </p>
              {hotel.average_rating && parseFloat(hotel.average_rating) > 0 && (
                <div className="flex items-center mb-2">
                  <Star className="h-4 w-4 text-yellow-400 fill-yellow-400 mr-1" />
                  <span className="text-sm text-gray-600">
                    {parseFloat(hotel.average_rating).toFixed(1)} ({hotel.total_reviews || 0} đánh giá)
                  </span>
                </div>
              )}
            </div>
          </div>
          <div className="mt-4 flex justify-between items-center">
            <div>
              <p className="text-teal-600 font-bold">
                {hotel.price ? `${hotel.price.toLocaleString()} đ` : "Liên hệ để biết giá"}
              </p>
              <p className="text-gray-500 text-sm">mỗi đêm</p>
            </div>
            <Button
              size="sm"
              className="bg-teal-600 hover:bg-teal-700"
              onClick={(e) => {
                e.preventDefault()
                onBookClick(hotel.id, hotel.address)
              }}
            >
              Đặt ngay
            </Button>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

const Pagination: FC<{
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}> = ({ currentPage, totalPages, onPageChange }) => (
  <div className="flex justify-center mt-8 gap-2">
    <Button size="sm" variant="outline" disabled={currentPage === 1} onClick={() => onPageChange(currentPage - 1)}>
      Trang trước
    </Button>
    <span className="px-4 py-2 flex items-center">
      {currentPage} / {totalPages}
    </span>
    <Button
      size="sm"
      variant="outline"
      disabled={currentPage === totalPages}
      onClick={() => onPageChange(currentPage + 1)}
    >
      Trang sau
    </Button>
  </div>
)

// Main Component
const Homepage: FC = () => {
  const router = useRouter()
  const isLoggedIn = useAuth()
  const { hasToken } = useAuth()

  // State
  const [showLoginDialog, setShowLoginDialog] = useState(false)
  const [activeTab, setActiveTab] = useState("all")
  const [searchData, setSearchData] = useState<SearchData>(INITIAL_SEARCH_DATA)
  const [showRoomResults, setShowRoomResults] = useState(false)
  const [page, setPage] = useState(1)
  const [dateErrors, setDateErrors] = useState<DateErrors>({})
  const [isSearching, setIsSearching] = useState(false)

  const limit = 8

  // Initialize dates from localStorage or set defaults
  useEffect(() => {
    const savedSearchData = localStorage.getItem("hotelSearchData")
    if (savedSearchData) {
      try {
        const parsed = JSON.parse(savedSearchData)
        setSearchData({
          location: parsed.address || "",
          checkIn: parsed.checkIn || "",
          checkOut: parsed.checkOut || "",
          guests: parsed.guests?.toString() || "2",
        })
      } catch (error) {
        console.error("Error parsing saved search data:", error)
        // Set default dates if no saved data or error
        const defaultDates = getDefaultDates()
        setSearchData((prev) => ({
          ...prev,
          checkIn: defaultDates.checkIn,
          checkOut: defaultDates.checkOut,
        }))
      }
    } else {
      // Set default dates if no saved data
      const defaultDates = getDefaultDates()
      setSearchData((prev) => ({
        ...prev,
        checkIn: defaultDates.checkIn,
        checkOut: defaultDates.checkOut,
      }))
    }
  }, [])

  // Custom hooks
  const {
    hotels,
    loading: loadingHotels,
    totalPages,
    error,
    refetch,
  } = useHotels(page, limit, searchData.location, showRoomResults)

  // Handlers
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = e.target
    console.log('Homepage: Input change:', name, value)
    
    setSearchData((prev) => ({
      ...prev,
      [name]: value,
    }))

    // Lưu thay đổi vào localStorage khi thay đổi location
    if (name === "location") {
      console.log('Homepage: Location changed to:', value)
      const currentSearchData = localStorage.getItem("hotelSearchData")
      let savedData = {}
      
      if (currentSearchData) {
        try {
          savedData = JSON.parse(currentSearchData)
        } catch (error) {
          console.error("Error parsing saved search data:", error)
        }
      }
      
      // Cập nhật address trong localStorage
      const updatedData = {
        ...savedData,
        address: value
      }
      
      localStorage.setItem("hotelSearchData", JSON.stringify(updatedData))
    }

    if (name === "checkIn" || name === "checkOut") {
      setDateErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }, [])

  const handleSearch = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()

      // Use default dates if not provided
      let finalCheckIn = searchData.checkIn
      let finalCheckOut = searchData.checkOut

      if (!finalCheckIn || !finalCheckOut) {
        const defaultDates = getDefaultDates()
        finalCheckIn = finalCheckIn || defaultDates.checkIn
        finalCheckOut = finalCheckOut || defaultDates.checkOut

        setSearchData((prev) => ({
          ...prev,
          checkIn: finalCheckIn,
          checkOut: finalCheckOut,
        }))
      }

      const errors = validateDates(finalCheckIn, finalCheckOut)
      setDateErrors(errors)

      if (Object.keys(errors).length > 0) return

      setIsSearching(true)

      // Save search data to localStorage before API call
      const searchParams = {
        address: searchData.location,
        checkIn: finalCheckIn,
        checkOut: finalCheckOut,
        guests: Number(searchData.guests),
      }
      localStorage.setItem("hotelSearchData", JSON.stringify(searchParams))

      try {
        setShowRoomResults(true)
      } catch (err) {
        console.error("Search error:", err)
        setDateErrors({ checkIn: "Lỗi khi tìm kiếm khách sạn." })
      } finally {
        setIsSearching(false)
      }
    },
    [searchData],
  )

  const handleBookClick = useCallback(
    (hotelId: string, hotelAddress: string) => {
      if (!isLoggedIn) {
        setShowLoginDialog(true)
      } else {
        // Use default dates if not provided
        let finalCheckIn = searchData.checkIn
        let finalCheckOut = searchData.checkOut

        if (!finalCheckIn || !finalCheckOut) {
          const defaultDates = getDefaultDates()
          finalCheckIn = finalCheckIn || defaultDates.checkIn
          finalCheckOut = finalCheckOut || defaultDates.checkOut
        }

        // Save search data with hotel address to localStorage
        const searchParams = {
          address: hotelAddress,
          checkIn: finalCheckIn,
          checkOut: finalCheckOut,
          guests: Number(searchData.guests),
        }
        localStorage.setItem("hotelSearchData", JSON.stringify(searchParams))

        // Navigate to room search with hotel address
        setSearchData((prev) => ({
          ...prev,
          location: hotelAddress,
          checkIn: finalCheckIn,
          checkOut: finalCheckOut,
        }))
        setShowRoomResults(true)
      }
    },
    [isLoggedIn, searchData],
  )

  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }, [])

  const handleBackToHome = useCallback(() => {
    setShowRoomResults(false)
    setSearchData(INITIAL_SEARCH_DATA)
    setDateErrors({})
    setPage(1)

    // Set default dates
    const defaultDates = getDefaultDates()
    setSearchData((prev) => ({
      ...prev,
      checkIn: defaultDates.checkIn,
      checkOut: defaultDates.checkOut,
    }))
  }, [])

  const handleFeaturedRoomBookClick = useCallback(
    (hotelAddress: string) => {
      if (!isLoggedIn) {
        setShowLoginDialog(true)
      } else {
        // Use default dates if not provided
        let finalCheckIn = searchData.checkIn
        let finalCheckOut = searchData.checkOut

        if (!finalCheckIn || !finalCheckOut) {
          const defaultDates = getDefaultDates()
          finalCheckIn = finalCheckIn || defaultDates.checkIn
          finalCheckOut = finalCheckOut || defaultDates.checkOut
        }

        // Save search data with hotel address to localStorage
        const searchParams = {
          address: hotelAddress,
          checkIn: finalCheckIn,
          checkOut: finalCheckOut,
          guests: Number(searchData.guests),
        }
        localStorage.setItem("hotelSearchData", JSON.stringify(searchParams))

        // Navigate to room search with hotel address
        setSearchData((prev) => ({
          ...prev,
          location: hotelAddress,
          checkIn: finalCheckIn,
          checkOut: finalCheckOut,
        }))
        setShowRoomResults(true)
      }
    },
    [isLoggedIn, searchData],
  )

  // Memoized values
  const memoizedHotels = useMemo(() => hotels, [hotels])

  return (
    <div className="min-h-screen bg-white flex flex-col">
     {hasToken ? (
        <HeaderUser />
      ) : (
        <header className="bg-white shadow-sm">
          <div className="container mx-auto px-4 py-4 flex justify-between items-center">
            <Link href="/" className="text-2xl font-bold text-gray-800">
              StayFinder
            </Link>
            <div className="flex gap-4">
              <Link href="/auth/login">
                <Button variant="outline">Login</Button>
              </Link>
              <Link href="/auth/register">
                <Button>Register</Button>
              </Link>
            </div>
          </div>
        </header>
      )}
      {/* Conditional Content */}
      {showRoomResults ? (
        <RoomSearch
          address={searchData.location}
          checkIn={searchData.checkIn}
          checkOut={searchData.checkOut}
          guests={Number(searchData.guests)}
          onBack={handleBackToHome}
        />
      ) : (
        <>
          {/* Hero Section with Search */}
          <section className="relative bg-gradient-to-b from-teal-600 to-teal-700 text-white py-16">
            <div className="container mx-auto px-4">
              <div className="text-center mb-10">
                <h1 className="text-4xl md:text-5xl font-bold mb-4">Tìm chỗ nghỉ lý tưởng cho bạn</h1>
                <p className="text-xl opacity-90">Khám phá các khách sạn, khu nghỉ dưỡng và homestay tuyệt vời</p>
              </div>

              {/* Search Form */}
              <div className="relative z-10 max-w-4xl mx-auto">
                <SearchForm
                  searchData={searchData}
                  onInputChange={handleInputChange}
                  onSubmit={handleSearch}
                  dateErrors={dateErrors}
                  isLoading={isSearching}
                />
              </div>
            </div>

            {/* Wave decoration */}
            <div className="absolute bottom-0 left-0 right-0">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 120" className="w-full h-auto">
                <path
                  fill="#ffffff"
                  fillOpacity="1"
                  d="M0,64L80,69.3C160,75,320,85,480,80C640,75,800,53,960,48C1120,43,1280,53,1360,58.7L1440,64L1440,120L1360,120C1280,120,1120,120,960,120C800,120,640,120,480,120C320,120,160,120,80,120L0,120Z"
                />
              </svg>
            </div>
          </section>

          {/* Featured Hotels */}
          <section className="py-16 bg-white">
            <div className="container mx-auto px-4">
              <FeaturedRooms
                address={searchData.location}
                checkIn={searchData.checkIn}
                checkOut={searchData.checkOut}
                guests={Number(searchData.guests)}
                onBookClick={handleFeaturedRoomBookClick}
              />

              <div className="my-8 flex justify-between items-center">
                <h2 className="text-3xl font-bold text-gray-800">Khách sạn nổi bật</h2>
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-auto">
                  <TabsList className="bg-white border border-gray-200">
                    <TabsTrigger
                      value="all"
                      className="data-[state=active]:bg-teal-50 data-[state=active]:text-teal-600"
                    >
                      Tất cả
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              {error && (
                <div className="text-center py-8 text-red-600 bg-red-50 rounded-lg">
                  <p className="font-medium">Lỗi: {error}</p>
                  <Button variant="outline" onClick={refetch} className="mt-2">
                    Thử lại
                  </Button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {(() => {
                  console.log('Render hotels section:', { 
                    loadingHotels, 
                    hotelsCount: memoizedHotels.length, 
                    error,
                    showRoomResults 
                  })
                  
                  if (loadingHotels) {
                    return Array.from({ length: 8 }).map((_, index) => (
                      <Card key={index} className="overflow-hidden h-full animate-pulse">
                        <div className="h-48 bg-gray-200" />
                        <CardContent className="p-5">
                          <div className="h-4 bg-gray-200 rounded mb-2" />
                          <div className="h-3 bg-gray-200 rounded mb-4" />
                          <div className="flex justify-between items-center">
                            <div className="h-4 bg-gray-200 rounded w-20" />
                            <div className="h-8 bg-gray-200 rounded w-16" />
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  } else if (memoizedHotels.length === 0) {
                    return (
                      <div className="col-span-4 text-center py-12">
                        <HotelIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500 text-lg">Không có khách sạn nào.</p>
                      </div>
                    )
                  } else {
                    return memoizedHotels.map((hotel) => (
                      <HotelCard key={hotel.id} hotel={hotel} onBookClick={handleBookClick} />
                    ))
                  }
                })()}
              </div>
            </div>
          </section>

          {/* Destinations Section */}
          <section className="py-16 bg-gray-50">
            <div className="container mx-auto px-4">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-bold text-gray-800">Điểm đến nổi bật</h2>
                <Link href="/blog" className="text-teal-600 hover:text-teal-700 font-medium flex items-center">
                  Xem tất cả
                  <ChevronRight className="ml-1 h-5 w-5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {DESTINATIONS.map((destination) => (
                  <Link key={destination.id} href={destination.link}>
                    <Card className="overflow-hidden h-full hover:shadow-lg transition-shadow group">
                      <div className="relative h-48">
                        <img
                          src={destination.image || "/placeholder.svg"}
                          alt={destination.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                      </div>
                      <CardContent className="p-5">
                        <h3 className="text-xl font-bold mb-2 text-gray-800 group-hover:text-teal-600 transition-colors">
                          {destination.title}
                        </h3>
                        <p className="text-gray-600 mb-4">{destination.description}</p>
                        <div className="flex items-center text-teal-600 font-medium">
                          <span>Khám phá ngay</span>
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* Why Choose Us */}
          <section className="py-16 bg-white">
            <div className="container mx-auto px-4">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-gray-800 mb-4">Tại sao chọn StayFinder?</h2>
                <p className="text-gray-600 max-w-3xl mx-auto">
                  Chúng tôi cung cấp trải nghiệm đặt phòng tốt nhất với nhiều lựa chọn, giá cả cạnh tranh và dịch vụ
                  khách hàng tuyệt vời.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <Card className="border-0 shadow-md">
                  <CardContent className="p-6 text-center">
                    <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Search className="h-8 w-8 text-teal-600" />
                    </div>
                    <h3 className="text-xl font-bold mb-3 text-gray-800">Tìm kiếm dễ dàng</h3>
                    <p className="text-gray-600">
                      Tìm kiếm và so sánh hàng nghìn khách sạn và khu nghỉ dưỡng chỉ trong vài giây.
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-md">
                  <CardContent className="p-6 text-center">
                    <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Star className="h-8 w-8 text-teal-600" />
                    </div>
                    <h3 className="text-xl font-bold mb-3 text-gray-800">Đánh giá thực tế</h3>
                    <p className="text-gray-600">Đọc đánh giá từ khách hàng thực tế để đưa ra quyết định đúng đắn.</p>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-md">
                  <CardContent className="p-6 text-center">
                    <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Calendar className="h-8 w-8 text-teal-600" />
                    </div>
                    <h3 className="text-xl font-bold mb-3 text-gray-800">Đặt phòng linh hoạt</h3>
                    <p className="text-gray-600">
                      Chính sách hủy linh hoạt và nhiều tùy chọn thanh toán cho sự thuận tiện của bạn.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </section>

          {/* Newsletter
          <section className="py-16 bg-teal-600 text-white">
            <div className="container mx-auto px-4">
              <div className="max-w-3xl mx-auto text-center">
                <h2 className="text-3xl font-bold mb-4">Đăng ký nhận thông tin ưu đãi</h2>
                <p className="text-teal-100 mb-8">
                  Nhận thông báo về các ưu đãi đặc biệt, điểm đến mới và mẹo du lịch hữu ích.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto">
                  <input
                    type="email"
                    placeholder="Địa chỉ email của bạn"
                    className="flex-1 px-4 py-3 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-teal-300"
                  />
                  <Button className="bg-white text-teal-600 hover:bg-teal-50">Đăng ký</Button>
                </div>
              </div>
            </div>
          </section> */}
        </>
      )}

      {/* Login Dialog */}
      <Dialog open={showLoginDialog} onOpenChange={setShowLoginDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Đăng nhập để tiếp tục</DialogTitle>
            <DialogDescription>Bạn cần đăng nhập để có thể đặt phòng khách sạn.</DialogDescription>
          </DialogHeader>
          <div className="flex gap-4 mt-4">
            <Button
              onClick={() => {
                setShowLoginDialog(false)
                router.push("/auth/login")
              }}
              className="flex-1"
            >
              Đăng nhập
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setShowLoginDialog(false)
                router.push("/auth/register")
              }}
              className="flex-1"
            >
              Đăng ký
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Footer */}
      <FooterBusiness />
    </div>
  )
}

export default Homepage
