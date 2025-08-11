"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowLeft, Building, Calendar, Clock, MapPin, Star, User, Coffee, Soup, Leaf, Hotel, Mountain, ChevronRight } from "lucide-react"
import HeaderUser from "@/components/header-user"
import FooterBusiness from "@/components/footer_business"
import FeaturedRooms from "@/components/FeaturedRooms"
import { useState, useEffect } from "react"


export default function HaiDuongPage() {
  const [hasToken, setHasToken] = useState(false)

  useEffect(() => {
    const token = document.cookie
      .split("; ")
      .find((row) => row.startsWith("token="))
    setHasToken(!!token)
  }, [])
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-cyan-50 to-white">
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

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <Link href="/blog" className="inline-flex items-center text-emerald-700 hover:text-teal-800 mb-6 font-medium transition-all">
            <ArrowLeft className="mr-2 h-5 w-5" />
            Quay lại Blog
          </Link>

          <div className="mb-8 flex flex-col md:flex-row gap-8 items-start">
            <div className="flex-1">
              <h1 className="text-4xl md:text-5xl font-extrabold mb-4 text-teal-700 flex items-center gap-3">
                <Mountain className="h-8 w-8 text-emerald-500" />
                Chí Linh: Thiên Đường Ẩn Mình
              </h1>
              <div className="flex flex-wrap items-center text-gray-500 mb-6 gap-5">
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-1 text-emerald-600" />
                  <span>28/05/2025</span>
                </div>
                <div className="flex items-center">
                  <User className="h-4 w-4 mr-1 text-emerald-600" />
                  <span>Bởi <span className="font-semibold text-teal-700">Chuyên gia du lịch</span></span>
                </div>
              </div>
            </div>
            <div className="flex-1 aspect-video rounded-3xl overflow-hidden shadow-lg border-4 border-teal-100">
              <img
                src="/list-5-dia-diem-du-lich-chi-linh-hai-duong-duoc-ua-chuong-202305240709513119.jpg?height=500&width=1000&text=Chi+Linh+Sao+Do+Panorama"
                alt="Toàn cảnh Chi Lăng Sao Đỏ"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="prose max-w-none mb-12 prose-headings:text-emerald-700 prose-p:text-gray-700">
            <p className="text-lg leading-relaxed mb-6">
              <span className="rounded-full inline-flex items-center px-3 py-1 bg-emerald-100 text-emerald-700 font-bold text-base mr-2">
                <Leaf className="h-5 w-5 mr-1" /> Thiên nhiên
              </span>
              Nằm giữa những ngọn đồi xanh mướt và hồ nước trong lành, <b>Chi Lăng Sao Đỏ</b> là một trong những điểm đến bí ẩn nhất Việt Nam.
              Nơi đây mang đến cho du khách sự kết hợp hoàn hảo giữa vẻ đẹp thiên nhiên, di sản văn hóa phong phú và tiện nghi hiện đại, lý tưởng cho những ai muốn vừa nghỉ dưỡng vừa khám phá.
            </p>

            <h2 className="text-2xl font-bold mt-8 mb-4 flex items-center gap-2">
              <Mountain className="h-7 w-7 text-emerald-600" /> Vẻ Đẹp Thiên Nhiên
            </h2>
            <p className="mb-6">
              Chi Lăng Sao Đỏ được thiên nhiên ưu ái với cảnh sắc thay đổi theo mùa. 
              <span className="bg-yellow-100 text-yellow-700 px-2 py-0.5 mx-1 rounded">Mùa xuân</span>, đồi hoa dại rực rỡ; 
              <span className="bg-green-100 text-green-700 px-2 py-0.5 mx-1 rounded">mùa hè</span>, rừng cây xanh mướt; 
              <span className="bg-orange-100 text-orange-700 px-2 py-0.5 mx-1 rounded">mùa thu</span>, cả vùng đất nhuộm vàng; 
              <span className="bg-blue-100 text-blue-700 px-2 py-0.5 mx-1 rounded">mùa đông</span>, sương mù tạo nên không gian huyền ảo.
            </p>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <img
                src="/list-5-dia-diem-du-lich-chi-linh-hai-duong-duoc-ua-chuong-202305240709513119.jpg?height=300&width=400&text=Spring+Landscape"
                alt="Cảnh xuân"
                className="rounded-xl shadow border border-emerald-100"
              />
              <img
                src="/list-5-dia-diem-du-lich-chi-linh-hai-duong-duoc-ua-chuong-202305240712034237.jpg?height=300&width=400&text=Summer+Forest"
                alt="Rừng mùa hè"
                className="rounded-xl shadow border border-emerald-100"
              />
            </div>
            <p className="mb-6">
              Khu vực này nổi tiếng với nhiều hồ nước nguyên sơ, đặc biệt là <span className="font-semibold text-teal-700">Hồ Gương</span>, nơi mặt nước trong vắt phản chiếu núi non tuyệt đẹp. Các cung đường trekking đa dạng giúp bạn dễ dàng khám phá cảnh quan và động thực vật địa phương.
            </p>

            <h2 className="text-2xl font-bold mt-8 mb-4 flex items-center gap-2">
              <Building className="h-7 w-7 text-emerald-600" /> Di Sản Văn Hóa Phong Phú
            </h2>
            <p className="mb-6">
              Chi Lăng Sao Đỏ có lịch sử lâu đời, từng là điểm giao thương quan trọng và chịu ảnh hưởng của nhiều nền văn hóa. Điều này thể hiện rõ qua kiến trúc, phong tục và ẩm thực địa phương.
            </p>
            <p className="mb-6">
              Du khách có thể tham quan các ngôi đền cổ, làng truyền thống và di tích lịch sử. <span className="italic text-emerald-700">Bảo tàng Văn hóa Chi Lăng</span> lưu giữ nhiều hiện vật quý giá, kể lại câu chuyện phát triển của vùng đất này.
            </p>
            <div className="aspect-video rounded-2xl overflow-hidden mb-6 shadow border border-emerald-100">
              <img
                src="/list-5-dia-diem-du-lich-chi-linh-hai-duong-duoc-ua-chuong-202305240712034237.jpg?height=400&width=800&text=Traditional+Village"
                alt="Làng truyền thống"
                className="w-full h-full object-cover"
              />
            </div>

            <h2 className="text-2xl font-bold mt-8 mb-4 flex items-center gap-2">
              <Soup className="h-7 w-7 text-emerald-600" /> Ẩm Thực Đặc Sắc
            </h2>
            <p className="mb-6">
              Ẩm thực Chi Lăng Sao Đỏ là điểm nhấn với nguyên liệu tươi ngon từ địa phương. 
              Từ các món hầm đậm đà đến bánh gạo tinh tế, mỗi món ăn đều mang đậm hương vị vùng miền.
            </p>
            <p className="mb-6 flex items-center">
              <Coffee className="h-5 w-5 text-amber-700 mr-2" />
              Đừng quên thưởng thức <span className="font-semibold text-amber-800 mx-1">trà Chi Lăng</span> nổi tiếng, được trồng trên các sườn đồi với hương thơm và vị đặc trưng. Các nhà hàng, chợ địa phương luôn sẵn sàng phục vụ bạn những món ăn truyền thống hấp dẫn.
            </p>

            <h2 className="text-2xl font-bold mt-8 mb-4 flex items-center gap-2">
              <Hotel className="h-7 w-7 text-teal-600" /> Nơi Lưu Trú
            </h2>
            <p className="mb-6">
              Chi Lăng Sao Đỏ có nhiều lựa chọn lưu trú phù hợp với mọi nhu cầu: từ <span className="font-semibold text-teal-700">resort sang trọng view toàn cảnh</span>, đến <span className="font-semibold text-teal-700">homestay ấm cúng trong nhà truyền thống</span>, giúp bạn có những giây phút nghỉ ngơi trọn vẹn sau ngày dài khám phá.
            </p>
          </div>

          <div className="mb-12">
            <FeaturedRooms address="Chí Linh" />
          </div>

          <div className="bg-gradient-to-r from-emerald-50 to-teal-100 rounded-2xl p-8 mb-12 shadow">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 text-emerald-700"><ChevronRight className="h-5 w-5" /> Mẹo du lịch Chi Lăng Sao Đỏ</h2>
            <ul className="space-y-4">
              <li className="flex items-start">
                <Clock className="h-5 w-5 text-teal-600 mr-2 mt-0.5" />
                <div>
                  <span className="font-semibold">Thời điểm lý tưởng:</span> <span className="text-green-700">Mùa xuân (tháng 3-5)</span> và <span className="text-orange-700">mùa thu (tháng 9-11)</span> khí hậu dễ chịu, cảnh sắc đẹp.
                </div>
              </li>
              <li className="flex items-start">
                <Building className="h-5 w-5 text-teal-600 mr-2 mt-0.5" />
                <div>
                  <span className="font-semibold">Chỗ ở:</span> Nên đặt phòng trước vào mùa cao điểm và dịp lễ để có lựa chọn tốt nhất.
                </div>
              </li>
              <li className="flex items-start">
                <MapPin className="h-5 w-5 text-teal-600 mr-2 mt-0.5" />
                <div>
                  <span className="font-semibold">Di chuyển:</span> Thuê xe tự lái sẽ thuận tiện cho việc khám phá, ngoài ra còn có xe buýt và tour địa phương.
                </div>
              </li>
              <li className="flex items-start">
                <Calendar className="h-5 w-5 text-teal-600 mr-2 mt-0.5" />
                <div>
                  <span className="font-semibold">Thời gian lưu trú:</span> Nên dành ít nhất 3-5 ngày để trải nghiệm trọn vẹn Chi Lăng Sao Đỏ.
                </div>
              </li>
            </ul>
          </div>
        </div>
      </main>

      <FooterBusiness />
    </div>
  )
}