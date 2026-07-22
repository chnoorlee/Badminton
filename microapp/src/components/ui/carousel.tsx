import * as React from "react"
import { View, Swiper, SwiperItem, type ViewProps } from "@tarojs/components"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-taro"

type CarouselProps = ViewProps & {
  orientation?: "horizontal" | "vertical"
  opts?: Record<string, unknown>
  setApi?: (api: unknown) => void
}

type CarouselContextProps = {
  orientation: "horizontal" | "vertical"
  current: number
  setCurrent: (n: number) => void
  total: number
  setTotal: (n: number) => void
  scrollPrev: () => void
  scrollNext: () => void
  canScrollPrev: boolean
  canScrollNext: boolean
}

const CarouselContext = React.createContext<CarouselContextProps | null>(null)

function useCarousel() {
  const context = React.useContext(CarouselContext)
  if (!context) {
    throw new Error("useCarousel must be used within a <Carousel />")
  }
  return context
}

function Carousel({
  orientation = "horizontal",
  className,
  children,
  ...props
}: CarouselProps) {
  const [current, setCurrent] = React.useState(0)
  const [total, setTotal] = React.useState(0)

  const scrollPrev = React.useCallback(() => {
    setCurrent((prev) => Math.max(0, prev - 1))
  }, [])

  const scrollNext = React.useCallback(() => {
    setCurrent((prev) => Math.min(total - 1, prev + 1))
  }, [total])

  return (
    <CarouselContext.Provider
      value={{
        orientation,
        current,
        setCurrent,
        total,
        setTotal,
        scrollPrev,
        scrollNext,
        canScrollPrev: current > 0,
        canScrollNext: current < total - 1,
      }}
    >
      <View
        data-slot="carousel"
        className={cn("relative overflow-visible", className)}
        {...props}
      >
        {children}
      </View>
    </CarouselContext.Provider>
  )
}

function CarouselContent({
  className,
  children,
  ...props
}: ViewProps) {
  const { orientation, current, setCurrent, setTotal } = useCarousel()
  const childArray = React.Children.toArray(children)

  React.useEffect(() => {
    setTotal(childArray.length)
  }, [childArray.length, setTotal])

  return (
    <Swiper
      data-slot="carousel-content"
      className={cn("overflow-hidden", className)}
      vertical={orientation === "vertical"}
      current={current}
      onChange={(e) => setCurrent(e.detail.current)}
      {...props}
    >
      {childArray.map((child, index) => (
        <SwiperItem key={index}>{child}</SwiperItem>
      ))}
    </Swiper>
  )
}

function CarouselItem({
  className,
  ...props
}: ViewProps) {
  return (
    <View
      data-slot="carousel-item"
      className={cn("min-w-0 shrink-0 grow-0 basis-full", className)}
      {...props}
    />
  )
}

function CarouselPrevious({
  className,
  variant = "outline",
  size = "icon-sm",
  ...props
}: React.ComponentProps<typeof Button> & { disabled?: boolean }) {
  const { orientation, scrollPrev, canScrollPrev } = useCarousel()

  return (
    <Button
      data-slot="carousel-previous"
      variant={variant}
      size={size}
      className={cn(
        "absolute z-10 touch-manipulation rounded-full bg-background/80",
        orientation === "horizontal"
          ? "top-1/2 -left-12 -translate-y-1/2"
          : "-top-12 left-1/2 -translate-x-1/2 rotate-90",
        !canScrollPrev && "pointer-events-none opacity-50",
        className
      )}
      onTap={scrollPrev}
      onClick={scrollPrev}
      {...props}
    >
      <ChevronLeft />
    </Button>
  )
}

function CarouselNext({
  className,
  variant = "outline",
  size = "icon-sm",
  ...props
}: React.ComponentProps<typeof Button> & { disabled?: boolean }) {
  const { orientation, scrollNext, canScrollNext } = useCarousel()

  return (
    <Button
      data-slot="carousel-next"
      variant={variant}
      size={size}
      className={cn(
        "absolute z-10 touch-manipulation rounded-full bg-background/80",
        orientation === "horizontal"
          ? "top-1/2 -right-12 -translate-y-1/2"
          : "-bottom-12 left-1/2 -translate-x-1/2 rotate-90",
        !canScrollNext && "pointer-events-none opacity-50",
        className
      )}
      onTap={scrollNext}
      onClick={scrollNext}
      {...props}
    >
      <ChevronRight />
    </Button>
  )
}

export {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  useCarousel,
}
