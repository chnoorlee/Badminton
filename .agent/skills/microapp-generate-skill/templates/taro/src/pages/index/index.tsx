/**
 * 样式强约束（普通小程序主应用）：
 * 布局、间距、字号、圆角、阴影、颜色等静态视觉必须优先使用 TailwindCSS className；
 * 禁止用成片内联 style 或页面级 SCSS/CSS 承接可用 Tailwind 表达的样式。
 * 内联 style 仅用于运行时动态值（接口背景图、主题色 token、动态定位/尺寸）或 Taro/H5 兼容补丁；
 * 兼容场景须在 style 上一行写 `// eslint-disable-next-line tailwind/no-inline-style`。
 * 禁止固定 px 的 Tailwind 任意值（如 w-[340px]、text-[14px]）；优先 text-xs/sm/base/lg 等标准字号类。
 */
import { View, Text, Image } from '@tarojs/components'
import { useDidShow } from '@tarojs/taro'
import { useCallback, useState } from 'react'
import { Network } from '@/network'
import emptyImage from '@/assets/empty.png'

export default function Index() {
  const [, setData] = useState<{ message?: string }>({})

  const refreshData = useCallback(() => {
    return Network.request({
      url: '/api/hello',
      method: 'GET',
    }).then((res) => {
      setData(res.data || {})
    })
  }, [])

  useDidShow(() => {
    void refreshData()
  })

  return (
    <View className="min-h-screen px-8">
      <View className="flex min-h-screen items-center justify-center">
        <View className="flex w-full flex-col items-center text-center">
          <Image
            src={emptyImage}
            mode="aspectFit"
            className="mb-2 h-[4.6rem] w-[4.6rem]"
          />
          <Text className="block text-base font-normal leading-6 text-neutral-500">
            这是一个空白的小程序示意
          </Text>
          <Text className="block text-base font-normal leading-6 text-neutral-500">
            你可以继续描述对小程序的需求～
          </Text>
        </View>
      </View>
    </View>
  )
}
