"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MapPin, Star, Users, Hotel } from "lucide-react"
import { useRouter } from "next/navigation"
const baseUrl = process.env.NEXT_PUBLIC_API_URL

interface Room {
  id: number
  name: string
  qualitypeople: number
  price: string
  active: boolean
}

interface Hotel {
  id: number
  name: string
  address: string
  description: string
  start_checkin: string
  end_checkin: string
  start_checkout: string
  end_checkout: string
  Rooms: Room[]
  average_rating: string
  total_reviews: number
  available_rooms: number
}

type RoomSearchParams = {
  address: string
  startDate: string
  endDate: string
  numGuests: number
  onBack?: () => void
}

export default function RoomSearchResults({
  address,
  startDate,
  endDate,
  numGuests,
  onBack,
}: RoomSearchParams) {
  const router = useRouter()
  const [hotels, setHotels] = useState<Hotel[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchHotels = async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`${baseUrl}/public/hotels/filter`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            address,
            startDate,
            endDate,
            numGuests,
          }),
        })
        if (!res.ok) throw new Error("Không thể tìm kiếm khách sạn")
        const data = await res.json()
        if (data.status === 200 && data.data) {
          setHotels(data.data)
        } else {
          setError("Không tìm thấy khách sạn phù hợp")
          setHotels([])
        }
      } catch (err: any) {
        setError(err.message || "Có lỗi xảy ra")
        setHotels([])
      } finally {
        setLoading(false)
      }
    }

    fetchHotels()
  }, [address, startDate, endDate, numGuests])

  return (
    <section className="min-h-[70vh] py-12 bg-gradient-to-b from-sky-50 via-white to-teal-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="outline" onClick={onBack} className="border-teal-500 text-teal-600 hover:bg-teal-50">
            ← Quay lại tìm kiếm
          </Button>
          <h2 className="text-3xl font-bold text-emerald-700 flex items-center gap-2">
            <Hotel className="h-7 w-7 text-sky-500" />
            Kết quả tìm kiếm
          </h2>
        </div>
        <div className="mb-6 text-gray-700">
          <span className="inline-flex items-center gap-1 bg-teal-100 px-3 py-1 rounded-full text-teal-700 font-semibold mr-2">
            <MapPin className="h-4 w-4" /> {address}
          </span>
          <span className="inline-flex items-center gap-1 bg-sky-100 px-3 py-1 rounded-full text-sky-700 font-semibold mr-2">
            <Users className="h-4 w-4" /> {numGuests} khách
          </span>
          <span className="inline-flex items-center gap-1 bg-yellow-100 px-3 py-1 rounded-full text-yellow-700 font-semibold">
            🗓 {startDate || "?"} → {endDate || "?"}
          </span>
        </div>
        {loading && (
          <div className="my-12 text-center text-teal-700 font-semibold text-xl">
            Đang tìm kiếm khách sạn phù hợp...
          </div>
        )}
        {error && (
          <div className="my-12 text-center text-red-600 font-semibold text-xl">
            {error}
          </div>
        )}
        {!loading && !error && hotels.length === 0 && (
          <div className="my-12 text-center text-gray-600 text-lg">
            Không có khách sạn nào phù hợp với tiêu chí.
          </div>
        )}
        {!loading && !error && hotels.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {hotels.map((hotel) => (
              <Card key={hotel.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="h-48 bg-gray-200">
                  {/* Placeholder for hotel image */}
                </div>
                <CardContent className="p-4">
                  <h3 className="font-bold text-lg mb-2">{hotel.name}</h3>
                  <p className="text-gray-600 mb-2 flex items-center">
                    <MapPin className="h-4 w-4 mr-1 flex-shrink-0" />
                    <span className="line-clamp-1">{hotel.address}</span>
                  </p>
                  <p className="text-gray-600 mb-4">{hotel.description}</p>
                  <div className="flex items-center mb-4">
                    <div className="bg-teal-500 text-white text-xs font-bold px-2 py-1 rounded mr-2">
                      {parseFloat(hotel.average_rating).toFixed(1)}
                    </div>
                    <span className="text-sm text-gray-600">
                      ({hotel.total_reviews} đánh giá)
                    </span>
                  </div>
                  <div className="space-y-2">
                    {hotel.Rooms.map((room) => (
                      <div key={room.id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                        <div>
                          <p className="font-medium">{room.name}</p>
                          <p className="text-sm text-gray-600">Tối đa {room.qualitypeople} người</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-teal-600">
                            {parseFloat(room.price).toLocaleString()} đ
                          </p>
                          <p className="text-sm text-gray-600">mỗi đêm</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Button 
                    className="w-full mt-4 bg-teal-600 hover:bg-teal-700"
                    onClick={() => router.push(`/hotels/${hotel.id}`)}
                  >
                    Xem chi tiết
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}