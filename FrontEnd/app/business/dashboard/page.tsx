"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bell, Building, Calendar, Edit, Hotel, MessageSquare, PlusCircle, Star, User } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import HeaderBusiness from "@/components/header-business"
import { useEffect, useState } from "react"
import ImageWithAuth from "@/components/ImageWithAuth"

export default function BusinessDashboard() {
  const [hotels, setHotels] = useState<any[]>([])
  const [hotelStats, setHotelStats] = useState<{ [hotelId: number]: any }>({})
  const [loadingHotels, setLoadingHotels] = useState(true)
  const [bookings, setBookings] = useState<any[]>([])
  const [loadingBookings, setLoadingBookings] = useState(true)

  useEffect(() => {
    const fetchBookings = async () => {
      setLoadingBookings(true)
      try {
        const token = document.cookie
          .split("; ")
          .find((row) => row.startsWith("token="))
          ?.split("=")[1]
        if (!token) return

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/bookings?page=1&limit=3`, {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        })
        const data = await res.json()
        if (data.status === 200) {
          setBookings(data.data.bookings)
        } else {
          setBookings([])
        }
      } catch {
        setBookings([])
      } finally {
        setLoadingBookings(false)
      }
    }
    fetchBookings()
  }, [])

  useEffect(() => {
    const fetchHotels = async () => {
      setLoadingHotels(true)
      try {
        const token = document.cookie
          .split("; ")
          .find((row) => row.startsWith("token="))
          ?.split("=")[1]
        if (!token) return

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/hotels?page=1&limit=4`, {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
        })
        const data = await res.json()
        if (data.status === 200) {
          console.log('Hotel data:', data.data.hotels)
          setHotels(data.data.hotels)
        } else {
          setHotels([])
        }
      } catch {
        setHotels([])
      } finally {
        setLoadingHotels(false)
      }
    }
    fetchHotels()
  }, [])

  useEffect(() => {
    const fetchStats = async () => {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1]
      if (!token || hotels.length === 0) return

      const statsObj: { [hotelId: number]: any } = {}
      await Promise.all(
        hotels.map(async (hotel) => {
          try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/business/hotels/${hotel.id}/bookings`, {
              headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
                "ngrok-skip-browser-warning": "true",
              },
            })
            const data = await res.json()
            if (data.status === 200) {
              statsObj[hotel.id] = {
                total_bookings: data.data.bookings.length
              }
            }
          } catch {}
        })
      )
      setHotelStats(statsObj)
    }
    fetchStats()
  }, [hotels])

  // Tính tổng số booking của tất cả khách sạn
  const totalBookings = Object.values(hotelStats).reduce((sum, stat) => sum + (stat?.total_bookings || 0), 0)

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
      <HeaderBusiness/>

      <main className="container mx-auto px-4 py-8">
        <section className="mb-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-white shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Tổng Chỗ Ở</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-800">{hotels.length}</div>
                <p className="text-xs text-gray-500 mt-1">
                  {hotels.filter(h => h.active).length} hoạt động, {hotels.filter(h => !h.active).length} đang chờ
                </p>
              </CardContent>
            </Card>
            <Card className="bg-white shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Tổng Đặt Phòng</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-800">{totalBookings}</div>
                <p className="text-xs text-gray-500 mt-1">Tổng số đặt phòng</p>
              </CardContent>
            </Card>
            <Card className="bg-white shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Đánh Giá Trung Bình</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-800 flex items-center">
                  4.8 <Star className="h-5 w-5 ml-1 fill-yellow-400 text-yellow-400" />
                </div>
                <p className="text-xs text-gray-500 mt-1">Dựa trên 87 đánh giá</p>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Chỗ Ở Của Tôi</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {loadingHotels ? (
              <div className="col-span-3 text-center py-8 text-gray-500">Đang tải...</div>
            ) : hotels.length === 0 ? (
              <div className="col-span-3 text-center py-8 text-gray-500">Không có chỗ ở nào.</div>
            ) : (
              hotels.map((hotel) => {
                // Debug log để xem cấu trúc dữ liệu
                console.log('Hotel:', hotel.name, 'Images:', hotel.ImageHotels)
                
                // Lấy image name từ nhiều cấu trúc khác nhau
                const getImageName = (hotel: any) => {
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
                  return null
                }

                const imageName = getImageName(hotel)
                
                return (
                <Card key={hotel.id} className="overflow-hidden bg-white shadow-lg hover:shadow-xl transition-shadow duration-300">
                  <div className="aspect-video relative">
                    <ImageWithAuth
                      imageName={imageName}
                      alt={hotel.name}
                      className="w-full h-full object-cover"
                      fallbackSrc="/placeholder.svg?height=300&width=400&text=Hotel+Image"
                    />
                    <div className="absolute top-2 right-2">
                      <Badge
                        variant={
                          hotel.status === "approved"
                            ? "default"
                            : hotel.status === "pending"
                            ? "secondary"
                            : "destructive"
                        }
                        className="px-3 py-1"
                      >
                        {hotel.status === "approved"
                          ? "Đã duyệt"
                          : hotel.status === "pending"
                          ? "Chờ duyệt"
                          : "Từ chối"}
                      </Badge>
                    </div>
                  </div>
                  <CardContent className="p-6">
                    <h3 className="font-semibold text-lg mb-2 text-gray-800">{hotel.name}</h3>
                    <p className="text-sm text-gray-600 mb-4">{hotel.address}</p>
                    {hotelStats[hotel.id] && (
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Calendar className="h-4 w-4" />
                        <span>Tổng đặt phòng: {hotelStats[hotel.id].total_bookings}</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )})
            )}
          </div>
          <div className="text-center mt-6">
            <Link href="/business/properties">
              <Button variant="outline" className="hover:bg-gray-100 transition-colors duration-300">
                Xem Tất Cả Chỗ Ở
              </Button>
            </Link>
          </div>
        </section>

        <section>
          <Card className="bg-white shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-gray-800">Đánh Giá Gần Đây</CardTitle>
            </CardHeader>
            <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  {
                    id: 1,
                    guest_name: "Nguyễn Văn A",
                    rating: 5,
                    comment: "Khách sạn rất đẹp, nhân viên phục vụ nhiệt tình. Phòng sạch sẽ, thoáng mát. Chắc chắn sẽ quay lại vào lần sau.",
                    date: "20/06/2024",
                    room: "Phòng Deluxe",
                    hotel: "Grand World 2"
                  },
                  {
                    id: 2,
                    guest_name: "Trần Thị B",
                    rating: 4,
                    comment: "Vị trí thuận tiện, giá cả hợp lý. Phòng rộng rãi, đầy đủ tiện nghi. Nhân viên thân thiện.",
                    date: "18/06/2024",
                    room: "Phòng Superior",
                    hotel: "Grand World 2"
                  },
                  {
                    id: 3,
                    guest_name: "Lê Văn C",
                    rating: 5,
                    comment: "Trải nghiệm tuyệt vời! Phòng view đẹp, bữa sáng ngon. Nhân viên phục vụ chu đáo.",
                    date: "15/06/2024",
                    room: "Phòng Suite",
                    hotel: "Grand World 2"
                  },
                  {
                    id: 4,
                    guest_name: "Phạm Thị D",
                    rating: 4,
                    comment: "Khách sạn mới, sạch sẽ. Vị trí gần trung tâm, dễ di chuyển. Giá cả phải chăng.",
                    date: "12/06/2024",
                    room: "Phòng Deluxe",
                    hotel: "Grand World 2"
                  }
                ].map((review) => (
                  <Card key={review.id} className="bg-white hover:shadow-md transition-shadow duration-300">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-semibold">
                            {review.guest_name.charAt(0)}
                      </div>
                      <div>
                            <p className="font-medium text-gray-800">{review.guest_name}</p>
                        <p className="text-sm text-gray-500">
                              Đã ở tại {review.room}
                        </p>
                      </div>
                    </div>
                    <div className="flex">
                      {Array(5)
                        .fill(0)
                            .map((_, i) => (
                          <Star
                                key={i}
                            className={`h-4 w-4 ${
                                  i < review.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                            }`}
                          />
                        ))}
                    </div>
                  </div>
                      <p className="text-gray-600 mb-3 leading-relaxed">{review.comment}</p>
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-gray-500">{review.date}</div>
                        <div className="text-sm text-gray-500">{review.hotel}</div>
                      </div>
                </CardContent>
              </Card>
            ))}
              </div>
            </CardContent>
          </Card>
        </section>
      </main>

      <footer className="bg-gray-800 text-white py-12 mt-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">StayFinder</h3>
              <p className="text-gray-300">Tìm và đặt chỗ ở hoàn hảo cho chuyến đi tiếp theo của bạn.</p>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Liên Kết Nhanh</h4>
              <ul className="space-y-2">
                <li>
                  <Link href="/" className="text-gray-300 hover:text-white transition-colors duration-300">
                    Trang Chủ
                  </Link>
                </li>
                <li>
                  <Link href="/search" className="text-gray-300 hover:text-white transition-colors duration-300">
                    Tìm Kiếm
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="text-gray-300 hover:text-white transition-colors duration-300">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="text-gray-300 hover:text-white transition-colors duration-300">
                    Về Chúng Tôi
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Hỗ Trợ</h4>
              <ul className="space-y-2">
                <li>
                  <Link href="/help" className="text-gray-300 hover:text-white transition-colors duration-300">
                    Trung Tâm Trợ Giúp
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="text-gray-300 hover:text-white transition-colors duration-300">
                    Liên Hệ
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="text-gray-300 hover:text-white transition-colors duration-300">
                    Câu Hỏi Thường Gặp
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="text-gray-300 hover:text-white transition-colors duration-300">
                    Điều Khoản Dịch Vụ
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Liên Hệ</h4>
              <address className="not-italic text-gray-300">
                <p>123 Đường Đặt Phòng</p>
                <p>Thành Phố, Quốc Gia</p>
                <p className="mt-2">Email: info@stayfinder.com</p>
                <p>Điện thoại: +1 234 567 890</p>
              </address>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
            <p>© {new Date().getFullYear()} StayFinder. Đã đăng ký Bản quyền.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
