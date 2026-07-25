import { useCallback, useEffect, useRef, useState } from "react";
import { View, Text, Image } from "@tarojs/components";
import { useLoad, useCardTaro } from "@tarojs/taro";
import {
  extractOpenCardLoadData,
  resolveCardData,
  type CardData,
  type OpenCardLoadData,
} from "@/services/card-data";
import { useIframeAuthSync } from "@/hooks/use-iframe-auth-sync";
import emptyImage from "@/empty.png";
import "./index.css";

export default function IndexPage() {
  const taroRef = useRef<openCardTaro>();
  useIframeAuthSync();
  const mountedRef = useRef(true);
  const bootstrappedRef = useRef(false);
  const loadDataRef = useRef<OpenCardLoadData>();
  const [, setCardData] = useState<CardData | null>(null);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const bootstrapCardData = useCallback(async () => {
    const taro = taroRef.current;
    if (!taro) {
      return;
    }

    const data = await resolveCardData(taro, loadDataRef.current);
    if (!mountedRef.current) {
      return;
    }
    setCardData(data ?? null);
  }, []);

  const tryBootstrapCardData = useCallback(() => {
    if (bootstrappedRef.current || !taroRef.current) {
      return;
    }
    bootstrappedRef.current = true;
    void bootstrapCardData();
  }, [bootstrapCardData]);

  useLoad((...args: unknown[]) => {
    const query = args[0] as Record<string, unknown> | undefined;
    const data = args[1] as OpenCardLoadData | undefined;
    loadDataRef.current = extractOpenCardLoadData(query, data);
    tryBootstrapCardData();
  });

  useCardTaro((taro) => {
    taroRef.current = taro;
    tryBootstrapCardData();
  });

  return (
    <View className="opencard-page">
      <View className="opencard-empty">
        <Image
          src={emptyImage}
         
          className="opencard-empty-image"
        />
        <Text className="opencard-empty-text">
          这是一个空白的自定义Feed卡示意
        </Text>
        <Text className="opencard-empty-text">
          你可以继续描述对自定义Feed卡的需求～
        </Text>
      </View>
    </View>
  );
}
