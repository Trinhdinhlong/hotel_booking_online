"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  ArrowLeft,
  Building,
  Calendar,
  Clock,
  MapPin,
  Star,
  User,
  Landmark,
  Soup,
  Coffee,
  ChevronRight,
} from "lucide-react"
import FeaturedRooms from "@/components/FeaturedRooms"
import FooterBusiness from "@/components/footer_business"
import HeaderUser from "@/components/header-user"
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
          <Link href="/blog" className="inline-flex items-center text-orange-700 hover:text-orange-900 mb-6 font-medium transition-all">
            <ArrowLeft className="mr-2 h-5 w-5" />
            Quay lại Blog
          </Link>

          <div className="mb-8 flex flex-col md:flex-row gap-8 items-start">
            <div className="flex-1">
              <h1 className="text-4xl md:text-5xl font-extrabold mb-4 text-orange-700 flex items-center gap-3">
                <Landmark className="h-8 w-8 text-orange-500" />
                Thành phố Hồ Chí Minh: Năng động & Đa sắc màu
              </h1>
              <div className="flex flex-wrap items-center text-gray-500 mb-6 gap-5">
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-1 text-orange-600" />
                  <span>10/06/2025</span>
                </div>
                <div className="flex items-center">
                  <User className="h-4 w-4 mr-1 text-orange-600" />
                  <span>Bởi <span className="font-semibold text-orange-700">Người yêu Sài Gòn</span></span>
                </div>
              </div>
            </div>
            <div className="flex-1 aspect-video rounded-3xl overflow-hidden shadow-lg border-4 border-orange-100">
              <img
                src="/Anh 2 cau anh sao sai gon_1624678717_1660296931.jpg?height=500&width=1000&text=Saigon+Panorama"
                alt="Thành phố Hồ Chí Minh panorama"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="prose max-w-none mb-12 prose-headings:text-orange-700 prose-p:text-gray-700">
            <p className="text-lg leading-relaxed mb-6">
              <span className="rounded-full inline-flex items-center px-3 py-1 bg-orange-100 text-orange-700 font-bold text-base mr-2">
                <Landmark className="h-5 w-5 mr-1" /> Văn hóa - Đô thị
              </span>
              <b>Thành phố Hồ Chí Minh (Sài Gòn)</b> là trung tâm kinh tế, văn hóa lớn nhất Việt Nam, nổi bật với nhịp sống sôi động, kiến trúc giao thoa Đông - Tây, những khu chợ sầm uất và nền ẩm thực đường phố đa dạng bậc nhất cả nước.
            </p>

            <h2 className="text-2xl font-bold mt-8 mb-4 flex items-center gap-2">
              <Landmark className="h-7 w-7 text-orange-600" /> Biểu tượng & Kiến trúc đặc sắc
            </h2>
            <p className="mb-6">
              Tới Sài Gòn, đừng quên ghé thăm <span className="font-semibold text-orange-700">Nhà thờ Đức Bà</span>, <span className="font-semibold text-orange-700">Bưu điện Thành phố</span>, <span className="font-semibold text-orange-700">Chợ Bến Thành</span>, <span className="font-semibold text-orange-700">Dinh Độc Lập</span>... vừa mang nét cổ kính, vừa là minh chứng cho lịch sử phát triển không ngừng của thành phố.
            </p>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <img
                src="/NHÀ-THỜ-ĐỨC-BÀ-1_1660297328.jpg?height=300&width=400&text=Notre+Dame+Cathedral"
                alt="Nhà thờ Đức Bà"
                className="rounded-xl shadow border border-orange-100"
              />
              <img
                src="/dia-diem-du-lich-sai-gon-13_1624702012.jpg?height=300&width=400&text=Ben+Thanh+Market"
                alt="Chợ Bến Thành"
                className="rounded-xl shadow border border-orange-100"
              />
            </div>
            <p className="mb-6">
              Đường phố Sài Gòn luôn tấp nập, sôi động ngày đêm, đặc biệt là các khu phố Tây Bùi Viện, phố đi bộ Nguyễn Huệ hay ven bờ kênh Nhiêu Lộc.
            </p>

            <h2 className="text-2xl font-bold mt-8 mb-4 flex items-center gap-2">
              <Soup className="h-7 w-7 text-orange-600" /> Ẩm thực Sài Gòn
            </h2>
            <p className="mb-6">
              Ẩm thực đường phố Sài Gòn là thiên đường cho mọi tín đồ ăn uống: <span className="font-semibold text-orange-700">bánh mì, hủ tiếu, cơm tấm, chè, các loại ốc</span>... Ngoài ra, các nhà hàng sang trọng và quán cà phê rooftop cũng là điểm hẹn lý tưởng cho trải nghiệm ẩm thực hiện đại.
            </p>
            <p className="mb-6 flex items-center">
              <Coffee className="h-5 w-5 text-amber-700 mr-2" />
              Cà phê Sài Gòn với không gian mở, sáng tạo, là nơi gặp gỡ, làm việc, thư giãn quen thuộc của người dân thành phố.
            </p>

            <h2 className="text-2xl font-bold mt-8 mb-4 flex items-center gap-2">
              <Building className="h-7 w-7 text-orange-600" /> Lưu trú & Trải nghiệm
            </h2>
            <p className="mb-6">
              Sài Gòn có đủ loại hình lưu trú: từ khách sạn 5 sao sang trọng, boutique hotel, đến homestay nhỏ xinh cho dân du lịch trẻ. Hầu hết đều nằm gần trung tâm, thuận tiện di chuyển tham quan, mua sắm, giải trí.
            </p>
          </div>

          <div className="mb-12">
            <FeaturedRooms address="TP.HCM" />
          </div>

          <div className="bg-gradient-to-r from-orange-50 to-yellow-100 rounded-2xl p-8 mb-12 shadow">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 text-orange-700">
              <ChevronRight className="h-5 w-5" /> Mẹo khám phá Sài Gòn
            </h2>
            <ul className="space-y-4">
              <li className="flex items-start">
                <Clock className="h-5 w-5 text-orange-600 mr-2 mt-0.5" />
                <div>
                  <span className="font-semibold">Thời điểm lý tưởng:</span> Từ tháng 12 đến tháng 4 năm sau, trời khô ráo, dễ chịu.
                </div>
              </li>
              <li className="flex items-start">
                <Building className="h-5 w-5 text-orange-600 mr-2 mt-0.5" />
                <div>
                  <span className="font-semibold">Chỗ ở:</span> Ưu tiên khách sạn/homestay ở Quận 1, Quận 3, gần các điểm tham quan, ẩm thực, giải trí nổi tiếng.
                </div>
              </li>
              <li className="flex items-start">
                <MapPin className="h-5 w-5 text-orange-600 mr-2 mt-0.5" />
                <div>
                  <span className="font-semibold">Di chuyển:</span> Có thể dùng xe máy, taxi, xe buýt hoặc đi bộ khám phá “đời sống Sài Gòn”.
                </div>
              </li>
              <li className="flex items-start">
                <Calendar className="h-5 w-5 text-orange-600 mr-2 mt-0.5" />
                <div>
                  <span className="font-semibold">Thời gian lưu trú:</span> 3-4 ngày là vừa đủ để lên lịch trình trải nghiệm tất cả những điểm nổi bật nhất.
                </div>
              </li>
            </ul>
          </div>
        </div>
      </main>
      <FooterBusiness/>
    </div>
  )
}