"use client"
import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Heart, MapPin, Star, Hotel, Bell, MessageSquare, User, ChevronLeft, Calendar, Trash2, Eye } from "lucide-react"

interface FavoriteHotel {
  id: number
  name: string
  location: string
  rating: number
  price: number
  image: string
  addedDate: string
  description: string
}

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<FavoriteHotel[]>([
    {
      id: 1,
      name: "Grand Plaza Hotel",
      location: "1 Tran Hung Dao, Hanoi",
      rating: 4.8,
      price: 150,
      image: "/placeholder.svg?height=200&width=300&text=Grand+Plaza",
      addedDate: "2025-01-20",
      description: "Luxury 5-star hotel in city center",
    },
    {
      id: 2,
      name: "Mountain Resort",
      location: "Chi Linh Sao Do",
      rating: 4.6,
      price: 120,
      image: "/placeholder.svg?height=200&width=300&text=Mountain+Resort",
      addedDate: "2025-01-18",
      description: "Beautiful mountain retreat with stunning views",
    },
    {
      id: 3,
      name: "Beach Paradise",
      location: "Coastal Area",
      rating: 4.9,
      price: 200,
      image: "/placeholder.svg?height=200&width=300&text=Beach+Paradise",
      addedDate: "2025-01-15",
      description: "Oceanfront resort with pristine beaches",
    },
  ])

  const removeFavorite = (id: number) => {
    setFavorites((prev) => prev.filter((hotel) => hotel.id !== id))
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-gray-800 flex items-center">
            <Hotel className="h-6 w-6 mr-2" />
            StayFinder
          </Link>
          <div className="hidden md:flex items-center space-x-6 text-gray-600">
            <Link href="/user/dashboard" className="hover:text-gray-900 flex items-center">
              <Calendar className="h-5 w-5 mr-1.5" />
              Dashboard
            </Link>
            <Link href="/user/bookings" className="hover:text-gray-900 flex items-center">
              <Calendar className="h-5 w-5 mr-1.5" />
              Đặt phòng
            </Link>
            <Link href="/blog" className="hover:text-gray-900 flex items-center">
              <MessageSquare className="h-5 w-5 mr-1.5" />
              Blog
            </Link>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0">2</Badge>
            </Button>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                <User className="h-5 w-5 text-gray-600" />
              </div>
              <div className="hidden md:block">
                <span className="font-medium">Nguyễn Văn A</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Link href="/user/dashboard" className="flex items-center text-gray-600 hover:text-gray-900 mb-4">
            <ChevronLeft className="mr-2 h-4 w-4" />
            Quay lại Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-gray-800">Khách sạn yêu thích</h1>
          <p className="text-gray-600 mt-2">Danh sách các khách sạn bạn đã lưu ({favorites.length} khách sạn)</p>
        </div>

        {/* Favorites Grid */}
        {favorites.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favorites.map((hotel) => (
              <Card key={hotel.id} className="overflow-hidden hover:shadow-lg transition-shadow group">
                <div className="relative">
                  <img
                    src={hotel.image || "/placeholder.svg"}
                    alt={hotel.name}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 right-3 bg-white rounded-full px-2 py-1 flex items-center shadow-md">
                    <Star className="h-4 w-4 text-yellow-400 fill-yellow-400 mr-1" />
                    <span className="text-sm font-bold">{hotel.rating}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-3 left-3 bg-white/80 hover:bg-white rounded-full"
                    onClick={() => removeFavorite(hotel.id)}
                  >
                    <Heart className="h-4 w-4 text-red-500 fill-red-500" />
                  </Button>
                </div>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold mb-1 text-gray-800 group-hover:text-teal-600 transition-colors">
                        {hotel.name}
                      </h3>
                      <p className="text-gray-600 mb-2 flex items-center">
                        <MapPin className="h-4 w-4 mr-1" />
                        {hotel.location}
                      </p>
                      <p className="text-sm text-gray-500 mb-3">{hotel.description}</p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-teal-600 font-bold">${hotel.price}</p>
                      <p className="text-gray-500 text-sm">mỗi đêm</p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeFavorite(hotel.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <Link href={`/hotels/${hotel.id}`}>
                        <Button size="sm" className="bg-teal-600 hover:bg-teal-700">
                          <Eye className="h-4 w-4 mr-1" />
                          Xem
                        </Button>
                      </Link>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <p className="text-xs text-gray-500">
                      Đã thêm vào {new Date(hotel.addedDate).toLocaleDateString("vi-VN")}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Chưa có khách sạn yêu thích</h3>
              <p className="text-gray-500 mb-4">Bạn chưa lưu khách sạn nào vào danh sách yêu thích</p>
              <Link href="/">
                <Button>Tìm khách sạn</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
