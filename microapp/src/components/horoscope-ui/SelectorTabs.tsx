import { ScrollView, View, Text } from '@tarojs/components'

export interface TabItem {
  key: string
  label: string
}

export interface SelectorTabsProps {
  items: TabItem[]
  activeKey: string
  accent: string
  accentBorder: string
  onChange: (key: string) => void
}

export default function SelectorTabs(props: SelectorTabsProps) {
  const { items, activeKey, accent, accentBorder, onChange } = props

  return (
    <ScrollView className='mb-5 w-full' scrollX enhanced showScrollbar={false}>
      <View className='flex flex-row items-center gap-1 px-1'>
        {items.map((item) => (
          <View
            key={item.key}
            className={
              item.key === activeKey
                ? 'shrink-0 rounded-[10px] bg-[rgba(255,255,255,0.18)] px-3 py-2'
                : 'shrink-0 px-3 py-2'
            }
            style={
              item.key === activeKey
                ? { border: `1px solid ${accentBorder}` }
                : {}
            }
            onClick={() => onChange(item.key)}
          >
            <Text
              className='whitespace-nowrap text-sm'
              style={{
                color:
                  item.key === activeKey ? accent : 'rgba(255,255,255,0.5)',
                fontWeight: item.key === activeKey ? '600' : '400',
              }}
            >
              {item.label}
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  )
}
