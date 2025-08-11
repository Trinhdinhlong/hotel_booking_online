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
  Soup,
  Coffee,
  Landmark,
  Leaf,
  ChevronRight,
} from "lucide-react"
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
                <Landmark className="h-8 w-8 text-emerald-500" />
                Hà Nội: Thủ Đô Ngàn Năm Văn Hiến
              </h1>
              <div className="flex flex-wrap items-center text-gray-500 mb-6 gap-5">
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-1 text-emerald-600" />
                  <span>10/06/2025</span>
                </div>
                <div className="flex items-center">
                  <User className="h-4 w-4 mr-1 text-emerald-600" />
                  <span>Bởi <span className="font-semibold text-teal-700">Người yêu Hà Nội</span></span>
                </div>
              </div>
            </div>
            <div className="flex-1 aspect-video rounded-3xl overflow-hidden shadow-lg border-4 border-teal-100">
              <img
                src="/nha-hat-lon-ha-noi-1.jpg?height=500&width=1000&text=Hanoi+Panorama"
                alt="Hà Nội panorama"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="prose max-w-none mb-12 prose-headings:text-emerald-700 prose-p:text-gray-700">
            <p className="text-lg leading-relaxed mb-6">
              <span className="rounded-full inline-flex items-center px-3 py-1 bg-emerald-100 text-emerald-700 font-bold text-base mr-2">
                <Leaf className="h-5 w-5 mr-1" /> Văn hóa - Lịch sử
              </span>
              <b>Hà Nội</b> - trái tim của Việt Nam, là nơi giao thoa giữa truyền thống và hiện đại. Thủ đô ngàn năm văn hiến này nổi bật với phố cổ rêu phong, hồ nước thơ mộng, công trình kiến trúc Pháp, cùng nhịp sống hiện đại và nền ẩm thực đặc sắc.
            </p>

            <h2 className="text-2xl font-bold mt-8 mb-4 flex items-center gap-2">
              <Landmark className="h-7 w-7 text-teal-600" /> Những Dấu Ấn Lịch Sử
            </h2>
            <p className="mb-6">
              Hà Nội lưu giữ nhiều di tích lịch sử quan trọng như <span className="font-semibold text-teal-700">Hoàng thành Thăng Long</span>, <span className="font-semibold text-teal-700">Văn Miếu - Quốc Tử Giám</span>, <span className="font-semibold text-teal-700">Lăng Chủ tịch Hồ Chí Minh</span>... Bước chân trên những con phố cổ, bạn như được sống lại giữa dòng chảy lịch sử ngàn năm.
            </p>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <img
                src="/chua-tran-quoc-ha-noi-1.jpg?height=300&width=400&text=Temple+of+Literature"
                alt="Văn Miếu"
                className="rounded-xl shadow border border-emerald-100"
              />
              <img
                src="/hoang-thanh-thang-long.jpg?height=300&width=400&text=Old+Quarter"
                alt="Phố cổ Hà Nội"
                className="rounded-xl shadow border border-emerald-100"
              />
            </div>
            <p className="mb-6">
              Những công trình kiến trúc Pháp như Nhà hát Lớn, cầu Long Biên, nhà thờ Lớn... mang đến vẻ đẹp hài hòa giữa phương Đông và phương Tây, tạo nên linh hồn riêng cho Hà Nội.
            </p>

            <h2 className="text-2xl font-bold mt-8 mb-4 flex items-center gap-2">
              <Soup className="h-7 w-7 text-emerald-600" /> Ẩm Thực Đặc Trưng
            </h2>
            <p className="mb-6">
              Ẩm thực Hà Nội nổi tiếng với các món ăn truyền thống như <span className="font-semibold text-teal-700">phở</span>, <span className="font-semibold text-teal-700">bún chả</span>, <span className="font-semibold text-teal-700">chả cá Lã Vọng</span>, <span className="font-semibold text-teal-700">bánh cuốn</span>... Mỗi món ăn là một câu chuyện văn hóa, là hương vị của đất trời và con người thủ đô.
            </p>
            <p className="mb-6 flex items-center">
              <Coffee className="h-5 w-5 text-amber-700 mr-2" />
              Đừng bỏ lỡ trải nghiệm cà phê trứng Hà Nội độc đáo tại các quán nhỏ ven hồ Hoàn Kiếm hay phố cổ.
            </p>

            <h2 className="text-2xl font-bold mt-8 mb-4 flex items-center gap-2">
              <Building className="h-7 w-7 text-emerald-600" /> Nghỉ Dưỡng Giữa Lòng Phố Cổ
            </h2>
            <p className="mb-6">
              Hà Nội có nhiều khách sạn, homestay và khu nghỉ dưỡng nằm ngay trong phố cổ hoặc ven hồ. Bạn có thể lựa chọn từ những khách sạn sang trọng mang phong cách Pháp cho đến homestay vintage xinh xắn, tất cả đều giúp bạn cảm nhận trọn vẹn nhịp sống Hà Nội.
            </p>
          </div>

          <div className="mb-12">
            <FeaturedRooms address="Hà Nội" />
          </div>

          <div className="bg-gradient-to-r from-emerald-50 to-teal-100 rounded-2xl p-8 mb-12 shadow">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 text-emerald-700">
              <ChevronRight className="h-5 w-5" /> Mẹo khám phá Hà Nội
            </h2>
            <ul className="space-y-4">
              <li className="flex items-start">
                <Clock className="h-5 w-5 text-teal-600 mr-2 mt-0.5" />
                <div>
                  <span className="font-semibold">Thời điểm lý tưởng:</span> Cuối thu (tháng 9-11) và đầu xuân (tháng 2-4) khi thời tiết mát mẻ, dễ chịu.
                </div>
              </li>
              <li className="flex items-start">
                <Building className="h-5 w-5 text-teal-600 mr-2 mt-0.5" />
                <div>
                  <span className="font-semibold">Chỗ ở:</span> Nên chọn khách sạn/homestay trong khu vực phố cổ để dễ dàng tham quan các điểm nổi bật.
                </div>
              </li>
              <li className="flex items-start">
                <MapPin className="h-5 w-5 text-teal-600 mr-2 mt-0.5" />
                <div>
                  <span className="font-semibold">Di chuyển:</span> Hãy thử trải nghiệm xích lô, xe buýt 2 tầng, hoặc đơn giản là đi bộ để cảm nhận không khí phố cổ.
                </div>
              </li>
              <li className="flex items-start">
                <Calendar className="h-5 w-5 text-teal-600 mr-2 mt-0.5" />
                <div>
                  <span className="font-semibold">Thời gian lưu trú:</span> Lý tưởng nên dành 3-4 ngày để khám phá trọn vẹn Hà Nội.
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