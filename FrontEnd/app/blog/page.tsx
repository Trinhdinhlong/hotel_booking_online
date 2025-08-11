"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  ChevronLeft,
  ChevronRight,
  Hotel,
  Search,
  Landmark,
  Mountain,
  Building2,
  Sun,
  MapPin,
} from "lucide-react"
import { useState, useEffect } from "react"
import HeaderUser from "@/components/header-user"
import FooterBusiness from "@/components/footer_business"

export default function BlogPage() {
  const [hasToken, setHasToken] = useState(false)

  useEffect(() => {
    const token = document.cookie
      .split("; ")
      .find((row) => row.startsWith("token="))
    setHasToken(!!token)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-tr from-emerald-50 via-sky-50 to-white">
      {hasToken ? (
        <HeaderUser />
      ) : (
        <header className="bg-white/90 shadow-sm sticky top-0 z-50 backdrop-blur">
          <div className="container mx-auto px-4 py-4 flex justify-between items-center">
            <Link href="/" className="text-2xl font-extrabold text-emerald-700 flex items-center gap-2 hover:text-teal-600 transition">
              <Landmark className="h-7 w-7 text-sky-500" />
              StayFinder
            </Link>
            <div className="flex gap-4">
              <Link href="/auth/login">
                <Button variant="outline" className="border-emerald-400 text-emerald-700 hover:bg-emerald-50">
                  Login
                </Button>
              </Link>
              <Link href="/auth/register">
                <Button className="bg-gradient-to-r from-sky-400 to-emerald-400 text-white font-semibold shadow hover:from-sky-500 hover:to-emerald-500">
                  Register
                </Button>
              </Link>
            </div>
          </div>
        </header>
      )}

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-extrabold mb-4 text-sky-700 flex items-center justify-center gap-2">
              <Sun className="h-7 w-7 text-yellow-400 animate-spin-slow" />
              Blog Du Lịch Nổi Bật
            </h1>
            <p className="text-xl text-emerald-700 font-medium">Khám phá điểm đến tuyệt vời & kinh nghiệm du lịch mới nhất</p>
          </div>

          {/* Featured Destination Slider */}
          <FeaturedSlider />

          <div className="mb-16">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-emerald-800 flex items-center gap-2">
                <Mountain className="h-6 w-6 text-sky-500" />
                Bài viết nổi bật
              </h2>
              <Link href="/blog/all" className="text-emerald-600 hover:text-sky-600 flex items-center font-semibold transition">
                Xem tất cả <ChevronRight className="h-4 w-4 ml-1" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
              <CardHover
                icon={<Mountain className="h-7 w-7 text-sky-400" />}
                name="Chi Lăng Sao Đỏ"
                date="28/05/2025"
                image="/list-5-dia-diem-du-lich-chi-linh-hai-duong-duoc-ua-chuong-202305240709513119.jpg?height=200&width=400&text=Chi+Linh+Sao+Do"
                desc="Khám phá cảnh sắc thiên nhiên tuyệt đẹp, di sản phong phú và ẩm thực hấp dẫn của Chí Linh Sao Đỏ."
                link="/blog/chi-linh-sao-do"
              />
              <CardHover
                icon={<Building2 className="h-7 w-7 text-green-500" />}
                name="Hải Dương"
                date="10/06/2025"
                image="list-5-dia-diem-du-lich-chi-linh-hai-duong-duoc-ua-chuong-202305240712034237.jpg?height=200&width=400&text=Hai+Duong"
                desc="Về miền đất văn hiến, thưởng thức đặc sản bánh đậu xanh, làng nghề và di tích nổi tiếng."
                link="/blog/hai-duong"
              />
              <CardHover
                icon={<Landmark className="h-7 w-7 text-emerald-600" />}
                name="Hà Nội"
                date="10/06/2025"
                image="Nha-hat-lon-TPHCM_1660295324.jpg?height=200&width=400&text=Ha+Noi"
                desc="Trải nghiệm phố cổ, ẩm thực đặc trưng và nhịp sống hiện đại của thủ đô nghìn năm tuổi."
                link="/blog/ha-noi"
              />
              <CardHover
                icon={<MapPin className="h-7 w-7 text-orange-500" />}
                name="TP. Hồ Chí Minh"
                date="10/06/2025"
                image="Anh 2 cau anh sao sai gon_1624678717_1660296931.jpg?height=200&width=400&text=Ho+Chi+Minh"
                desc="Khám phá nhịp sống sôi động, nền ẩm thực đa dạng và biểu tượng hiện đại của thành phố không ngủ."
                link="/blog/hcm"
              />
            </div>
          </div>

          {/* Banner */}
          <div className="mb-16 relative rounded-3xl overflow-hidden shadow-lg group hover:scale-[1.02] transition">
            <img
              src="/placeholder.svg?height=300&width=1200&text=Special+Offer"
              alt="Special Offer"
              className="w-full h-64 object-cover group-hover:scale-105 transition"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-sky-900/80 to-emerald-600/20 flex flex-col justify-center p-8 text-white">
              <h2 className="text-3xl font-bold mb-2 drop-shadow">Ưu đãi mùa hè</h2>
              <p className="text-xl mb-4 max-w-md drop-shadow">
                Giảm 20% cho tất cả các đặt phòng tại Chí Linh Sao Đỏ và Hải Dương từ tháng 6 đến tháng 8 năm 2025
              </p>
              <Button className="w-fit bg-gradient-to-r from-sky-500 to-emerald-400 text-white font-semibold shadow-lg hover:from-sky-600 hover:to-emerald-500">
                Đặt phòng ngay
              </Button>
            </div>
          </div>

          <div className="mb-16">
            <h2 className="text-2xl font-bold mb-6 text-emerald-800 flex items-center gap-2">
              <MapPin className="h-6 w-6 text-orange-400" />
              Điểm đến nổi bật
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <DestinationCard
                name="Chi Lăng Sao Đỏ"
                image="/list-5-dia-diem-du-lich-chi-linh-hai-duong-duoc-ua-chuong-202305240709513119.jpg?height=300&width=300&text=Chi+Linh+Sao+Do"
                link="/blog/chi-linh-sao-do"
                icon={<Mountain className="h-5 w-5 text-sky-400" />}
                badgeColor="bg-sky-200 text-sky-800"
              />
              <DestinationCard
                name="Hải Dương"
                image="/list-5-dia-diem-du-lich-chi-linh-hai-duong-duoc-ua-chuong-202305240711151637.jpg?height=300&width=300&text=Hai+Duong"
                link="/blog/hai-duong"
                icon={<Building2 className="h-5 w-5 text-green-600" />}
                badgeColor="bg-green-100 text-green-700"
              />
              <DestinationCard
                name="Hà Nội"
                image="/nha-hat-lon-ha-noi-1.jpg?height=300&width=300&text=Ha+Noi"
                link="/blog/ha-noi"
                icon={<Landmark className="h-5 w-5 text-emerald-700" />}
                badgeColor="bg-emerald-100 text-emerald-700"
              />
              <DestinationCard
                name="TP. Hồ Chí Minh"
                image="/Anh 2 cau anh sao sai gon_1624678717_1660296931.jpg?height=300&width=300&text=Ho+Chi+Minh"
                link="/blog/hcm"
                icon={<MapPin className="h-5 w-5 text-orange-500" />}
                badgeColor="bg-orange-100 text-orange-700"
              />
            </div>
          </div>

          <div className="mb-20">
            <h2 className="text-2xl font-bold mb-6 text-emerald-800 flex items-center gap-2">
              <Hotel className="h-6 w-6 text-emerald-500" />
              Travel Tips
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="p-6 shadow rounded-xl bg-white hover:shadow-2xl hover:-translate-y-1 transition">
                  <div className="flex flex-col h-full">
                    <div className="mb-4">
                      <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
                        <Hotel className="h-6 w-6 text-emerald-700" />
                      </div>
                      <h3 className="text-lg font-bold mb-2">
                        {i === 1 ? "Cách chọn phòng nghỉ lý tưởng" : i === 2 ? "Chuẩn bị hành lý thông minh" : "Di chuyển thuận tiện"}
                      </h3>
                    </div>
                    <p className="text-gray-600 mb-4 flex-grow">
                      {i === 1
                        ? "Bí quyết tìm và đặt phòng phù hợp với nhu cầu và ngân sách của bạn."
                        : i === 2
                          ? "Những vật dụng cần mang theo để chuyến đi thêm hoàn hảo."
                          : "Gợi ý các phương tiện di chuyển tối ưu tại điểm đến."}
                    </p>
                    <Link href={`/blog/tip-${i}`}>
                      <Button variant="link" className="p-0 text-emerald-700 font-semibold hover:text-sky-500 transition">
                        Đọc thêm
                      </Button>
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          </div>

        </div>
      </main>

      <FooterBusiness />
    </div>
  )
}

// CardHover: Card bài viết nổi bật với hiệu ứng, icon
function CardHover({
  icon,
  name,
  date,
  image,
  desc,
  link,
}: {
  icon: React.ReactNode
  name: string
  date: string
  image: string
  desc: string
  link: string
}) {
  return (
    <Link href={link} className="group">
      <Card className="overflow-hidden rounded-2xl shadow-lg group-hover:shadow-2xl transition-shadow bg-white hover:-translate-y-1 duration-200">
        <div className="relative aspect-video">
          <img
            src={image}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute top-3 left-3 bg-white/90 rounded-full px-3 py-1 flex items-center shadow text-emerald-700 font-semibold text-base gap-2">
            {icon}
            <span>{name}</span>
          </div>
        </div>
        <CardContent className="p-5">
          <div className="text-sm text-gray-500 mb-1 flex items-center gap-2">
            <Sun className="h-4 w-4 text-yellow-400" />
            {date}
          </div>
          <h3 className="text-xl font-bold mb-2 text-emerald-800 group-hover:text-sky-600 transition">
            {name}
          </h3>
          <p className="text-gray-600 mb-4">{desc}</p>
          <Button variant="outline" className="hover:border-sky-400 hover:text-sky-500 transition">
            Xem chi tiết
          </Button>
        </CardContent>
      </Card>
    </Link>
  )
}

// Destination Card Component with icon & badge
function DestinationCard({
  name,
  image,
  link,
  icon,
  badgeColor,
}: {
  name: string
  image: string
  link: string
  icon: React.ReactNode
  badgeColor: string
}) {
  return (
    <Link href={link} className="group">
      <Card className="overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-shadow cursor-pointer rounded-2xl">
        <div className="aspect-square relative">
          <img
            src={image}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className={`absolute left-3 top-3 px-3 py-1 rounded-full flex items-center gap-2 text-xs font-semibold shadow-md ${badgeColor}`}>
            {icon}
            {name}
          </div>
        </div>
      </Card>
    </Link>
  )
}

// Featured Slider Component (có hiệu ứng, icon, màu sắc)
function FeaturedSlider() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const slides = [
    {
      title: "Chi Lăng Sao Đỏ",
      icon: <Mountain className="h-7 w-7 text-sky-400" />,
      description: "Vẻ đẹp thiên nhiên, di sản văn hóa và trải nghiệm nghỉ dưỡng tuyệt vời.",
      image: "/list-5-dia-diem-du-lich-chi-linh-hai-duong-duoc-ua-chuong-202305240709513119.jpg?height=400&width=800&text=Chi+Linh+Sao+Do",
      link: "/blog/chi-linh-sao-do",
    },
    {
      title: "Hải Dương",
      icon: <Building2 className="h-7 w-7 text-green-600" />,
      description: "Khám phá làng nghề truyền thống, di tích lịch sử và đặc sản nổi tiếng.",
      image: "/list-5-dia-diem-du-lich-chi-linh-hai-duong-duoc-ua-chuong-202305240709513119.jpg?height=400&width=800&text=Hai+Duong",
      link: "/blog/hai-duong",
    },
    {
      title: "Hà Nội",
      icon: <Landmark className="h-7 w-7 text-emerald-700" />,
      description: "Trải nghiệm thủ đô nghìn năm tuổi với ẩm thực và phố cổ đặc sắc.",
      image: "/chua-tran-quoc-ha-noi-1.jpg?height=400&width=800&text=Ha+Noi",
      link: "/blog/ha-noi",
    },
    {
      title: "TP. Hồ Chí Minh",
      icon: <MapPin className="h-7 w-7 text-orange-500" />,
      description: "Thành phố năng động, hiện đại với nền ẩm thực đa dạng và nhịp sống sôi động.",
      image: "/Nha-hat-lon-TPHCM_1660295324.jpg?height=400&width=800&text=Ho+Chi+Minh",
      link: "/blog/ho-chi-minh",
    },
  ]

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1))
  }
  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1))
  }

  return (
    <div className="mb-16 relative">
      <h2 className="text-2xl font-bold mb-6 text-emerald-900 flex items-center gap-2">
        <Sun className="h-6 w-6 text-yellow-400 animate-spin-slow" />
        Điểm đến nổi bật
      </h2>
      <Card className="overflow-hidden rounded-2xl shadow-lg">
        <div className="relative h-96">
          <img
            src={slides[currentSlide].image}
            alt={slides[currentSlide].title}
            className="w-full h-full object-cover transition-all duration-300"
            style={{ filter: "brightness(0.96)" }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-sky-900/80 via-sky-500/10 to-transparent flex flex-col justify-end p-8 text-white">
            <div className="flex items-center gap-3 mb-2 drop-shadow-lg">
              {slides[currentSlide].icon}
              <h3 className="text-3xl font-extrabold">{slides[currentSlide].title}</h3>
            </div>
            <p className="text-lg mb-4 drop-shadow">{slides[currentSlide].description}</p>
            <Link href={slides[currentSlide].link}>
              <Button className="w-fit bg-gradient-to-r from-sky-400 to-emerald-400 text-white font-semibold shadow hover:from-sky-500 hover:to-emerald-500">
                Xem chi tiết
              </Button>
            </Link>
          </div>

          {/* Navigation Arrows */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-1/2 left-4 -translate-y-1/2 bg-white/40 hover:bg-sky-400/80 text-sky-600 shadow-lg rounded-full border border-sky-200"
            onClick={prevSlide}
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-6 w-6" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="absolute top-1/2 right-4 -translate-y-1/2 bg-white/40 hover:bg-sky-400/80 text-sky-600 shadow-lg rounded-full border border-sky-200"
            onClick={nextSlide}
            aria-label="Next slide"
          >
            <ChevronRight className="h-6 w-6" />
          </Button>

          {/* Slide Indicators */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
            {slides.map((_, index) => (
              <button
                key={index}
                className={`w-3 h-3 rounded-full border-2 border-white ${currentSlide === index ? "bg-white" : "bg-white/50"} transition`}
                onClick={() => setCurrentSlide(index)}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
        <CardContent className="p-6 bg-white">
          <p className="text-gray-700 font-medium text-base text-center">
            {currentSlide === 0 ? (
              <>Chi Lăng Sao Đỏ là điểm đến lý tưởng cho du khách yêu thiên nhiên, khám phá di tích và tận hưởng không gian nghỉ dưỡng chất lượng.</>
            ) : currentSlide === 1 ? (
              <>Hải Dương nổi bật với các làng nghề truyền thống, lễ hội đặc sắc và phong cảnh làng quê thanh bình.</>
            ) : currentSlide === 2 ? (
              <>Hà Nội gây ấn tượng bởi nét cổ kính, những phố cổ rêu phong, ẩm thực đa dạng và văn hóa đặc sắc.</>
            ) : (
              <>TP. Hồ Chí Minh - thành phố năng động, nơi hội tụ giữa nét hiện đại và truyền thống, điểm đến không thể bỏ lỡ của mọi du khách.</>
            )}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}