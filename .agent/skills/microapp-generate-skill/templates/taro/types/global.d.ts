/// <reference types="@tarojs/taro" />

declare const PROJECT_DOMAIN: string | undefined;
declare const DOUYIN_CLOUD_ENV_ID: string;
declare const DOUYIN_CLOUD_DEV_ENV_ID: string;
declare const DOUYIN_CLOUD_SERVICE_ID: string;
declare const UPLOAD_URL: string;
declare const DOWNLOAD_URL: string;

type DouyinCallContainerSuccessResult<T = unknown> = {
  data?: T | string;
  body?: T | string;
  statusCode: number;
  headers?: Record<string, unknown>;
  header?: Record<string, unknown>;
  errMsg?: string;
};

type DouyinCallContainerFailResult = {
  errMsg?: string;
};

type DouyinCloudInstance = {
  callContainer?: <T = unknown>(options: {
    path: string;
    id?: string;
    usePrefetchCache?: boolean;
    init?: {
      method?: string;
      header?: Record<string, unknown>;
      timeout?: number;
      body?: unknown;
    };
    success?: (result: DouyinCallContainerSuccessResult<T>) => void;
    fail?: (result: DouyinCallContainerFailResult) => void;
  }) => void;
  uploadFile: (params: {
    cloudPath: string;
    filePath: string;
    timeout?: number;
    success?: (res: { errMsg: string }) => void;
    fail?: (res: { errMsg: string; errNo: number }) => void;
  }) => void;
  downloadFile: (params: {
    cloudPath: string;
    filePath?: string;
    timeout?: number;
    success?: (res: {
      tempFilePath: string;
      filePath: string;
      errMsg: string;
    }) => void;
    fail?: (res: { errMsg: string; errNo: number }) => void;
  }) => void;
};

interface EventSourceTask {
  close: () => void;
  onClose: (cb: () => void) => void;
  onOpen: (cb: () => void) => void;
  onError: (cb: () => void) => void;
  onMessage: (cb: (chunk: { data: string; id: number }) => void) => void;
  readonly readyState: 0 | 1 | 2;
}

type SceneActivityScene = "bind" | "receive";

type SceneActivityEventType =
  | "bind" // 绑定福利
  | "receive" // 领取福利
  | "autoReceive" // 复访自动领取（基础库 3.32.0+）
  | "toUse"; // 复访“去使用”点击（基础库 3.32.0+）

type SceneActivityFailResult = {
  errMsg?: string;
  errNo?: number; // 21001 / 21011 / 21021 / 21041 等，详见官方错误码表
};

type SceneActivityBindResult = {
  mainTitle?: string; // 主标题
  subTitle?: string; // 副标题
  imageUrl?: string; // 封面图片
  leftButtonText?: string; // 关闭按钮文案
  rightButtonText?: string; // 引导标题文案
  extra?: string; // 福利信息（透传字符串）
  errMsg?: string; // "SceneActivityContext.bind:ok"
};

type SceneActivityQueryResult = {
  activityList: string[]; // 复访福利活动 id 列表
  errMsg?: string; // "SceneActivityContext.query:ok"
};

type SceneActivityReceiveResult = {
  welfareId?: string; // 复访营销活动 id
  errMsg?: string; // "SceneActivityContext.receive:ok"
};

type SceneActivityEvent = {
  eventType: SceneActivityEventType;
  data: {
    welfareId: string;
  };
};

type SceneActivityContext = {
  query: (options?: {
    success?: (result: SceneActivityQueryResult) => void;
    fail?: (result: SceneActivityFailResult) => void;
    complete?: () => void;
  }) => void;
  checkScene: (options: { scene: SceneActivityScene }) => boolean;
  bind: (options: {
    activityId?: string; // 留空时基础库默认选择最后创建的活动
    success?: (result: SceneActivityBindResult) => void;
    fail?: (result: SceneActivityFailResult) => void;
    complete?: () => void;
  }) => void;
  jump: (options?: {
    success?: (result: { errMsg?: string }) => void;
    fail?: (result: SceneActivityFailResult) => void; // 21041：需先调用 bind
    complete?: () => void;
  }) => void;
  receive: (options?: {
    success?: (result: SceneActivityReceiveResult) => void;
    fail?: (result: SceneActivityFailResult) => void;
    complete?: () => void;
  }) => void;
  on: (cb: (event: SceneActivityEvent) => void) => void; // 监听复访营销活动状态变更
};

type DouyinMiniProgramRuntime = {
  getEnvInfoSync?: () => { microapp?: { envType?: string } };
  getEnvInfoSync?: () => { microapp?: { envType?: string } }
  getSystemInfoSync?: () => { platform: string }
  createCloud?: (options: {
    envID: string;
    serviceID?: string;
  }) => DouyinCloudInstance;
  login?: (options: {
    success?: (result: { code?: string; errMsg?: string }) => void;
    fail?: (result: { errMsg?: string }) => void;
  }) => void;
  createEventSource(params: any, timeout?: number): EventSourceTask;
  canIUseVideoFormat?: (options: {
    format: "H.265"; // 视频编码格式，目前仅支持 H.265​
    success?: (result: {
      errMsg: string;
      result: boolean; // 表示是否支持特定编码格式的视频​
    }) => void;
    fail?: (result: { errMsg?: string }) => void;
    complete?: () => void;
  }) => void;
  prerenderVideo?: (options: {
    size?: number; // 预渲染资源大小，单位 byte，取值范围（0，10M]​。默认400*1024
    src: string; // 视频资源地址​
    success?: (result: { errMsg: string }) => void;
    fail?: (result: { errMsg?: string }) => void;
    complete?: () => void;
  }) => void;
  navigateToVideoView?: (options: {
    videoId?: string; // 被分享视频的 id，通过 onShareAppMessage extra.withVideoId=true 获取
    encryptedId?: string; // 加密后的抖音开放平台视频 id，与 videoId 二选一；同传时按 encryptedId 处理
    success?: (result: { errMsg: string }) => void;
    fail?: (result: { errMsg?: string; errCode?: number }) => void;
    complete?: () => void;
  }) => void;
  createSceneActivityContext?: () => SceneActivityContext; // 基础库 3.27.0+；同步返回侧边栏复访营销活动实例
  getSidebarActivity?: (options?: {
    success?: (result: { activityList: string[]; errMsg?: string }) => void;
    fail?: (result: { errMsg?: string; errorCode?: number; errorType?: string }) => void;
    complete?: () => void;
  }) => void; // 基础库 3.6.0+；获取生效中侧边栏活动 id 列表，可配合 tt.navigateToScene 使用
  navigateToScene?: (options: {
    scene: "sidebar"; // 目前仅支持跳转「侧边栏」场景
    activity: string; // 活动 id；不填或填错会兜底样式
    success?: (result: { code: 0 | 1; errMsg?: string }) => void; // code 0=成功跳转，1=用户取消
    fail?: (result: { errMsg?: string; errorCode?: number; errorType?: string }) => void;
    complete?: () => void;
  }) => void; // 基础库 3.6.0+；跳转到指定入口场景，目前仅支持 sidebar
  startFacialRecognitionVerify?: (options: {
    ticket: string; // 由服务端 /api/apps/facial_recognition/v3/get_ticket 获取，30 天有效
    scene: string; // 火山引擎为该小程序分配的业务场景值（microapp_xxx）
    certAppId: "1128" | "2329" | string; // 1128=抖音；2329=抖音极速版（抖音火山版 8663 已下线）
    success?: (result: { verifyResult: string; errMsg: string }) => void; // verifyResult 为中台 auth_ticket
    fail?: (result: { errMsg?: string; errNo?: number }) => void; // 错误码见 SOP：10101/21101~21113/10200/10208/10301/10104 等
    complete?: () => void;
  }) => void; // 基础库 2.52.0+；活体人脸识别，仅抖音/抖音极速版 22.4+ 支持
  showDouyinOpenAuth?: (options: {
    // 抖音开放平台已开通的 scope，例如 { im: 0, "im.media": 2 }
    // value: 0=必选（用户不可取消），1=非必选默认选中，2=非必选默认不选中
    // 每次调用为「全量授权」，不支持增量，需要把所有需要的 scope 一起传入
    scopes: Record<string, 0 | 1 | 2>;
    success?: (result: {
      ticket: string; // 即开放平台 authCode，需服务端换 access_token
      grantPermissions: string[]; // 用户实际授权的 scope 列表
      errMsg: string; // "showDouyinOpenAuth:ok"
    }) => void;
    fail?: (result: {
      errMsg?: string; // "showDouyinOpenAuth:fail ..."
      // 常见错误码：
      // 20000 scopes 为空/内部错误；20001 参数错误；
      // 10200/21105 用户拒绝授权；21104 该 scope 未配置使用场景；
      // 21100 登录失败、21101 取票失败、21102 拉 scope 失败、21103 取 code 失败；
      // 10301 当前宿主不支持；10403 unknown error
      errNo?: number;
    }) => void;
    complete?: () => void;
  }) => void; // 基础库 1.93.0+；仅抖音宿主，调起抖音开放能力授权弹窗
  getCustomButtonBoundingClientRect?: (options?: {
    measurementUnit?: "px" | "rpx"; // 默认 px
  }) => {
    // 左上角 logo/返回按钮位置；不存在或获取时机太早时为 undefined
    leftIcon?: {
      width: number;
      height: number;
      top: number; // 上边界坐标
      right: number; // 右边界坐标
      bottom: number; // 下边界坐标
      left: number; // 左边界坐标
    };
    // 右上角反馈+more+close 胶囊位置；不存在或获取时机太早时为 undefined
    capsule?: {
      width: number;
      height: number;
      top: number;
      right: number;
      bottom: number;
      left: number;
    };
    // 自定义导航栏可绘制区域
    customNavigation?: {
      width: number; // 可绘制区域宽度
      height: number; // 可绘制区域高度
      marginLeft: number; // 距可使用窗口的左边距
      marginRight: number; // 距可使用窗口的右边距
      marginTop: number; // 距可使用窗口的上边距
      centerLineToTop: number; // 中线到顶部的距离
    };
  }; // 同步方法，仅自定义导航栏下返回真实数据，建议在 onReady 后调用
};

declare module "*.png";
declare module "*.gif";
declare module "*.jpg";
declare module "*.jpeg";
declare module "*.svg";
declare module "*.css";
declare module "*.less";
declare module "*.scss";
declare module "*.sass";
declare module "*.styl";

declare namespace NodeJS {
  interface ProcessEnv {
    /** NODE 内置环境变量, 会影响到最终构建生成产物 */
    NODE_ENV: "development" | "production";
    /** 当前构建的平台 */
    TARO_ENV:
      | "weapp"
      | "swan"
      | "alipay"
      | "h5"
      | "rn"
      | "tt"
      | "quickapp"
      | "qq"
      | "jd";
    /**
     * 当前构建的小程序 appid
     * @description 若不同环境有不同的小程序，可通过在 env 文件中配置环境变量`TARO_APP_ID`来方便快速切换 appid， 而不必手动去修改 dist/project.config.json 文件
     * @see https://taro-docs.jd.com/docs/next/env-mode-config#特殊环境变量-taro_app_id
     */
    TARO_APP_ID: string;
    DOUYIN_CLOUD_ENV_ID?: string;
    DOUYIN_CLOUD_DEV_ENV_ID?: string;
    DOUYIN_CLOUD_SERVICE_ID?: string;
  }
}
