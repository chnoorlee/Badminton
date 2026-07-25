/// <reference types="@tarojs/taro" />

declare const PROJECT_DOMAIN: string | undefined;
declare const DOUYIN_CLOUD_ENV_ID: string;
declare const DOUYIN_CLOUD_DEV_ENV_ID: string;
declare const DOUYIN_CLOUD_SERVICE_ID: string;
declare const UPLOAD_URL: string;
declare const DOWNLOAD_URL: string;

type DouyinCloudInstance = Taro.openCard.CloudInstance;

type OpenCardRequestFailResult = Taro.openCard.CallbackResult;

type OpenCardRequestSuccessResult<T> =
  Taro.openCard.RequestSuccessCallbackResult<T> & {
    body?: T | string;
    statusCode: number;
    headers?: Record<string, unknown>;
    header?: Record<string, unknown>;
  };

type OpenCardRequestOption<T, D> = Taro.openCard.RequestOption<T, D>;

type OpenCardUploadFileOption = Taro.openCard.UploadFileOption;

type OpenCardDownloadFileOption = Taro.openCard.DownloadFileOption;

type openCardTaro = Taro.openCard.InstanceTaro;

declare namespace Taro {
  interface AppConfig {
    cards?: string[];
    renderType: 'lynx';
  }
}

declare module '*.css' {
  const content: Record<string, string>
  export default content
}

declare module '*.png';
declare module '*.jpg';
declare module '*.jpeg';
declare module '*.gif';
declare module '*.svg';
