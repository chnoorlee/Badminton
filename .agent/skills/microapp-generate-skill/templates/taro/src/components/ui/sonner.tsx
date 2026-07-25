import Taro from "@tarojs/taro"

function toast(message: string, options?: { icon?: string; duration?: number }) {
  Taro.showToast({
    title: message,
    icon: (options?.icon as "success" | "error" | "loading" | "none") ?? "none",
    duration: options?.duration ?? 2000,
  })
}

function Toaster() {
  return null
}

export { Toaster, toast }
