"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { Checkbox } from "@/components/ui/checkbox"
import { Hotel, MapPin, Search, List, Grid } from "lucide-react"

export default function SearchPage() {
  const [viewMode, setViewMode] = useState<"grid" | "list">("list")

  // Mock hotels data
  const hotels = [
    {
      id: "1",
      name: "Khu Nghỉ Dưỡng & Spa Sang Trọng",
      location: "Chi Linh Sao Đỏ, Việt Nam",
      description:
        "Trải nghiệm sự sang trọng và thoải mái tại khu nghỉ dưỡng của chúng tôi nằm trong vùng Chi Linh Sao Đỏ xinh đẹp.",
      price: 120,
      rating: 4.8,
      reviews: 246,
      image: "/placeholder.svg?height=200&width=400&text=Luxury+Resort",
      amenities: ["Wi-Fi Miễn Phí", "Hồ Bơi", "Spa", "Nhà Hàng", "Đỗ Xe Miễn Phí"],
    },
    {
      id: "2",
      name: "Khách Sạn Tầm Nhìn Núi",
      location: "Khu Vực Núi, Cao Nguyên",
      description:
        "Tận hưởng tầm nhìn núi tuyệt đẹp và không khí trong lành tại khách sạn thoải mái của chúng tôi ở vùng cao nguyên.",
      price: 95,
      rating: 4.6,
      reviews: 189,
      image: "/placeholder.svg?height=200&width=400&text=Mountain+Hotel",
      amenities: ["Wi-Fi Miễn Phí", "Nhà Hàng", "Đường Mòn Leo Núi", "Bữa Sáng Miễn Phí"],
    },
    {
      id: "3",
      name: "Biệt Thự Bên Bờ Biển",
      location: "Khu Vực Ven Biển",
      description:
        "Thư giãn trong biệt thự sang trọng của chúng tôi với lối đi trực tiếp đến bãi biển nguyên sơ và làn nước trong vắt.",
      price: 150,
      rating: 4.9,
      reviews: 312,
      image: "/placeholder.svg?height=200&width=400&text=Beachfront+Villa",
      amenities: ["Wi-Fi Miễn Phí", "Bãi Biển Riêng", "Bếp", "Điều Hòa", "Đỗ Xe Miễn Phí"],
    },
    {
      id: "4",
      name: "Khách Sạn Phố Cổ",
      location: "Phố Cổ, Trung Tâm Thành Phố",
      description: "Lưu trú tại trung tâm khu phố cổ, dễ dàng tiếp cận các điểm tham quan văn hóa và ẩm thực.",
      price: 110,
      rating: 4.7,
      reviews: 275,
      image: "/placeholder.svg?height=200&width=400&text=Historic+Hotel",
      amenities: ["Wi-Fi Miễn Phí", "Nhà Hàng", "Quầy Bar", "Trung Tâm Thể Dục", "Dịch Vụ Phòng"],
    },
    {
      id: "5",
      name: "Nhà Nghỉ Ấm Cúng",
      location: "Khu Dân Cư, Ngoại Ô",
      description:
        "Trải nghiệm cuộc sống địa phương trong nhà nghỉ thoải mái của chúng tôi với không khí gia đình ấm áp.",
      price: 65,
      rating: 4.5,
      reviews: 128,
      image: "/placeholder.svg?height=200&width=400&text=Cozy+Homestay",
      amenities: ["Wi-Fi Miễn Phí", "Bếp", "Vườn", "Đỗ Xe Miễn Phí"],
    },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-teal-400 text-white">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-white flex items-center">
            <Hotel className="h-6 w-6 mr-2" />
            StayFinder
          </Link>
          <div className="flex gap-4">
            <Button variant="outline" className="text-white border-white hover:bg-teal-500">
              Đăng Nhập
            </Button>
            <Button variant="outline" className="text-white border-white hover:bg-teal-500">
              Đăng Ký
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="bg-white p-4 rounded-lg shadow-md mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <Input placeholder="Bạn muốn đi đâu?" className="pl-10" defaultValue="Chi Linh Sao Đỏ" />
            </div>
            <div className="flex space-x-2">
              <Input type="date" placeholder="Ngày nhận phòng" defaultValue="2025-06-15" />
              <Input type="date" placeholder="Ngày trả phòng" defaultValue="2025-06-20" />
            </div>
            <div className="relative">
              <Input placeholder="2 người lớn · 0 trẻ em · 1 phòng" />
            </div>
            <Button className="bg-teal-500 hover:bg-teal-600 text-white">Tìm Kiếm</Button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-6">
          {/* Filters */}
          <div className="w-full md:w-1/4">
            <div className="bg-white rounded-lg shadow-md p-4 mb-4">
              <h2 className="font-bold text-lg mb-4">Lọc theo:</h2>

              <div className="mb-6">
                <h3 className="font-semibold mb-2">Ngân sách của bạn (mỗi đêm)</h3>
                <div className="space-y-4">
                  <Slider defaultValue={[150]} max={300} step={10} />
                  <div className="flex justify-between text-sm">
                    <span>$0</span>
                    <span>$150+</span>
                    <span>$300+</span>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="font-semibold mb-2">Loại chỗ ở</h3>
                <div className="space-y-2">
                  {["Khách sạn", "Khu nghỉ dưỡng", "Nhà nghỉ", "Biệt thự", "Căn hộ"].map((type) => (
                    <div key={type} className="flex items-center">
                      <Checkbox id={`type-${type.toLowerCase()}`} />
                      <label htmlFor={`type-${type.toLowerCase()}`} className="ml-2 text-sm">
                        {type}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <h3 className="font-semibold mb-2">Tiện nghi</h3>
                <div className="space-y-2">
                  {[
                    "Wi-Fi Miễn Phí",
                    "Hồ Bơi",
                    "Đỗ Xe Miễn Phí",
                    "Nhà Hàng",
                    "Điều Hòa",
                    "Trung Tâm Thể Dục",
                    "Spa",
                  ].map((amenity) => (
                    <div key={amenity} className="flex items-center">
                      <Checkbox id={`amenity-${amenity.toLowerCase().replace(/\s+/g, "-")}`} />
                      <label htmlFor={`amenity-${amenity.toLowerCase().replace(/\s+/g, "-")}`} className="ml-2 text-sm">
                        {amenity}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Đánh giá của khách</h3>
                <div className="space-y-2">
                  {["Xuất sắc: 9+", "Rất tốt: 8+", "Tốt: 7+", "Hài lòng: 6+"].map((rating) => (
                    <div key={rating} className="flex items-center">
                      <Checkbox id={`rating-${rating.split(":")[0].toLowerCase().replace(/\s+/g, "-")}`} />
                      <label
                        htmlFor={`rating-${rating.split(":")[0].toLowerCase().replace(/\s+/g, "-")}`}
                        className="ml-2 text-sm"
                      >
                        {rating}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="w-full md:w-3/4">
            <div className="bg-white rounded-lg shadow-md p-4 mb-4">
              <div className="flex justify-between items-center">
                <h2 className="font-bold text-lg">Tìm thấy 5 chỗ ở</h2>
                <div className="flex items-center space-x-2">
                  <span className="text-sm">Sắp xếp theo:</span>
                  <select className="border rounded p-1 text-sm">
                    <option>Đề xuất</option>
                    <option>Giá (thấp đến cao)</option>
                    <option>Giá (cao đến thấp)</option>
                    <option>Đánh giá của khách</option>
                  </select>
                  <div className="flex border rounded">
                    <Button
                      variant={viewMode === "list" ? "default" : "ghost"}
                      size="icon"
                      className="h-8 w-8 rounded-none rounded-l"
                      onClick={() => setViewMode("list")}
                    >
                      <List className="h-4 w-4" />
                    </Button>
                    <Button
                      variant={viewMode === "grid" ? "default" : "ghost"}
                      size="icon"
                      className="h-8 w-8 rounded-none rounded-r"
                      onClick={() => setViewMode("grid")}
                    >
                      <Grid className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {hotels.map((hotel) => (
                <Link href={`/hotels/${hotel.id}`} key={hotel.id}>
                  <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                    {viewMode === "list" ? (
                      <div className="flex flex-col md:flex-row">
                        <div className="md:w-1/3">
                          <div className="h-full">
                            <img
                              src={hotel.image || "/placeholder.svg"}
                              alt={hotel.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </div>
                        <CardContent className="p-4 md:w-2/3 flex flex-col">
                          <div className="flex-1">
                            <div className="flex justify-between">
                              <h3 className="font-bold text-lg">{hotel.name}</h3>
                              <div className="flex items-center">
                                <div className="bg-teal-500 text-white text-xs font-bold px-2 py-1 rounded mr-2">
                                  {hotel.rating}
                                </div>
                                <span className="text-sm font-medium">
                                  {hotel.rating >= 4.8 ? "Xuất Sắc" : hotel.rating >= 4.5 ? "Tuyệt Vời" : "Rất Tốt"}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center text-gray-500 mb-2">
                              <MapPin className="h-4 w-4 mr-1" />
                              <span className="text-sm">{hotel.location}</span>
                            </div>
                            <p className="text-gray-600 mb-4">{hotel.description}</p>
                            <div className="flex flex-wrap gap-2 mb-4">
                              {hotel.amenities.map((amenity) => (
                                <span key={amenity} className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded">
                                  {amenity}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div className="flex justify-between items-end">
                            <div className="text-sm text-gray-500">
                              <span>{hotel.reviews} đánh giá</span>
                            </div>
                            <div className="text-right">
                              <div className="text-2xl font-bold text-teal-600">${hotel.price}</div>
                              <div className="text-sm text-gray-500 mb-2">mỗi đêm</div>
                              <Button className="bg-teal-500 hover:bg-teal-600 text-white">Xem Ưu Đãi</Button>
                            </div>
                          </div>
                        </CardContent>
                      </div>
                    ) : (
                      <div>
                        <div className="aspect-video">
                          <img
                            src={hotel.image || "/placeholder.svg"}
                            alt={hotel.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <CardContent className="p-4">
                          <h3 className="font-bold mb-1">{hotel.name}</h3>
                          <div className="flex items-center text-gray-500 mb-2">
                            <MapPin className="h-4 w-4 mr-1" />
                            <span className="text-sm">{hotel.location}</span>
                          </div>
                          <div className="flex items-center mb-4">
                            <div className="bg-teal-500 text-white text-xs font-bold px-2 py-1 rounded mr-2">
                              {hotel.rating}
                            </div>
                            <span className="text-sm font-medium">
                              {hotel.rating >= 4.8 ? "Xuất Sắc" : hotel.rating >= 4.5 ? "Tuyệt Vời" : "Rất Tốt"}
                            </span>
                            <span className="text-sm text-gray-500 ml-1">({hotel.reviews})</span>
                          </div>
                          <div className="flex justify-between items-end">
                            <div className="text-2xl font-bold text-teal-600">${hotel.price}</div>
                            <Button className="bg-teal-500 hover:bg-teal-600 text-white">Xem Ưu Đãi</Button>
                          </div>
                        </CardContent>
                      </div>
                    )}
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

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
                  <Link href="/" className="text-gray-300 hover:text-white">
                    Trang Chủ
                  </Link>
                </li>
                <li>
                  <Link href="/search" className="text-gray-300 hover:text-white">
                    Tìm Kiếm
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="text-gray-300 hover:text-white">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="text-gray-300 hover:text-white">
                    Về Chúng Tôi
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Hỗ Trợ</h4>
              <ul className="space-y-2">
                <li>
                  <Link href="/help" className="text-gray-300 hover:text-white">
                    Trung Tâm Trợ Giúp
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="text-gray-300 hover:text-white">
                    Liên Hệ
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="text-gray-300 hover:text-white">
                    Câu Hỏi Thường Gặp
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="text-gray-300 hover:text-white">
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
