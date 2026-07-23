import { appendGetQuery, createContainerPath } from "./network-url";

let douyinCloud: DouyinCloudInstance | null = null;
let douyinCloudRuntime: openCardTaro | null = null;

const getDouyinMicroappEnvType = (taro: openCardTaro): string | undefined => {
  try {
    return taro.getEnvInfoSync?.()?.microapp?.envType;
  } catch {
    // H5 facade may expose getEnvInfoSync but throw nonsupport when invoked.
    return undefined;
  }
};

export const isDouyinMiniProgram = (taro: openCardTaro): boolean => {
  return (
    typeof taro.getEnv === "function" &&
    Boolean(taro.ENV_TYPE) &&
    taro.getEnv() === taro.ENV_TYPE.TT
  );
};

export const isWebPreviewEnv = (taro: openCardTaro): boolean => {
  return taro.getSystemInfoSync?.()?.platform === 'devtools'
}

export const isDouyinTestEnv = (taro: openCardTaro): boolean => {
  return getDouyinMicroappEnvType(taro) === "development";
};

const getDouyinCloudEnvID = (taro: openCardTaro): string => {
  return isDouyinTestEnv(taro)
    ? DOUYIN_CLOUD_DEV_ENV_ID
    : DOUYIN_CLOUD_ENV_ID;
};

const getDouyinCloudEnvIDName = (taro: openCardTaro): string => {
  return isDouyinTestEnv(taro)
    ? "douyin_cloud_dev_env_id"
    : "douyin_cloud_env_id";
};

const parseContainerResponseBody = (
  body: unknown,
  dataType?: string,
): unknown => {
  if (typeof body !== "string") {
    return body;
  }

  if (dataType === "json" || dataType === undefined) {
    try {
      return JSON.parse(body);
    } catch {
      return body;
    }
  }

  return body;
};

const getDouyinCloud = (taro: openCardTaro): DouyinCloudInstance | null => {
  if (douyinCloudRuntime === taro) {
    return douyinCloud;
  }

  douyinCloudRuntime = taro;

  const envID = getDouyinCloudEnvID(taro);
  if (!taro.createCloud || !envID) {
    douyinCloud = null;
    return douyinCloud;
  }

  douyinCloud = taro.createCloud({
    envID,
    ...(DOUYIN_CLOUD_SERVICE_ID ? { serviceID: DOUYIN_CLOUD_SERVICE_ID } : {}),
  });

  return douyinCloud;
};

export const canUseDouyinContainer = (taro: openCardTaro): boolean => {
  return Boolean(getDouyinCloud(taro)?.callContainer);
};

let pendingDouyinLoginSessionPromise: Promise<void> | null = null;

const ensureDouyinLoginSession = (taro: openCardTaro): Promise<void> => {
  if (pendingDouyinLoginSessionPromise) {
    return pendingDouyinLoginSessionPromise;
  }

  pendingDouyinLoginSessionPromise = new Promise<void>((resolve, reject) => {
    if (!taro.login) {
      reject(new Error("tt.login is unavailable"));
      return;
    }

    taro.login({
      success: () => resolve(),
      fail: (result) => {
        reject(new Error(result.errMsg || "tt.login failed"));
      },
    });
  }).finally(() => {
    pendingDouyinLoginSessionPromise = null;
  });

  return pendingDouyinLoginSessionPromise;
};

export const requestByDouyinContainer = (
  taro: openCardTaro,
  option: OpenCardRequestOption<any, any>,
): Promise<OpenCardRequestSuccessResult<any>> => {
  const cloud = getDouyinCloud(taro);
  const callContainer = cloud?.callContainer;
  if (!cloud || !callContainer) {
    const envID = getDouyinCloudEnvID(taro);
    const error = {
      errMsg: envID
        ? "request:fail douyin cloud callContainer is unavailable"
        : `request:fail ${getDouyinCloudEnvIDName(taro)} is required for createCloud`,
    };
    option.fail?.(error as never);
    option.complete?.(error as never);
    return Promise.reject(error);
  }

  const method = option.method ?? "GET";
  const requestPromise = new Promise<OpenCardRequestSuccessResult<any>>(
    (resolve, reject) => {
      callContainer.call(cloud, {
        path: appendGetQuery(
          createContainerPath(option.url),
          option.data as Record<string, any> | undefined,
          method,
        ),
        init: {
          method,
          header: option.header,
          ...(option.timeout ? { timeout: option.timeout } : {}),
          ...(method.toUpperCase() === "GET" ? {} : { body: option.data }),
        },
        success: (result) => {
          const payload = "data" in result ? result.data : result.body;
          const response: OpenCardRequestSuccessResult<any> = {
            data: parseContainerResponseBody(payload, option.dataType),
            statusCode: result.statusCode,
            header: result.headers ?? result.header ?? {},
            cookies: [],
            errMsg: result.errMsg ?? "request:ok",
          };
          option.success?.(response);
          option.complete?.(response);
          resolve(response);
        },
        fail: (result) => {
          const error = {
            errMsg: result.errMsg || "request:fail callContainer error",
          };
          option.fail?.(error as never);
          option.complete?.(error as never);
          reject(error);
        },
      });
    },
  );

  return requestPromise;
};

export const uploadByDouyinContainer = (
  taro: openCardTaro,
  option: OpenCardUploadFileOption & { fileName?: string },
) => {
  const cloud = getDouyinCloud(taro);
  const uploadFile = cloud?.uploadFile;
  if (!uploadFile) {
    const envID = getDouyinCloudEnvID(taro);
    const error = {
      errMsg: envID
        ? "request:fail douyin cloud uploadFile is unavailable"
        : `request:fail ${getDouyinCloudEnvIDName(taro)} is required for createCloud`,
    };
    option.fail?.(error as never);
    option.complete?.(error as never);
    return Promise.reject(error) as ReturnType<openCardTaro["uploadFile"]>;
  }

  const requestPromise = (async () => {
    await ensureDouyinLoginSession(taro);
    return new Promise<Taro.openCard.UploadFileSuccessCallbackResult>(
      (resolve, reject) => {
        uploadFile.bind(cloud)({
          filePath: option.filePath,
          cloudPath: option.fileName ?? "",
          success: (result) => {
            console.log("[uploadFile] raw result:", JSON.stringify(result));
            const response: Taro.openCard.UploadFileSuccessCallbackResult = {
              data: "",
              statusCode: 200,
              errMsg: result.errMsg,
            };
            option.success?.(response);
            option.complete?.(response);
            resolve(response);
          },
          fail: (result) => {
            console.log("[uploadFile] fail result:", result);
            const error = {
              errMsg: result.errMsg || "request:fail uploadFile error",
            };
            option.fail?.(error as never);
            option.complete?.(error as never);
            reject(error);
          },
        });
      },
    );
  })();

  return requestPromise as ReturnType<openCardTaro["uploadFile"]>;
};

export const downloadByDouyinContainer = (
  taro: openCardTaro,
  option: OpenCardDownloadFileOption,
) => {
  const cloud = getDouyinCloud(taro);
  const downloadFile = cloud?.downloadFile as (params: {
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
  if (!downloadFile) {
    const envID = getDouyinCloudEnvID(taro);
    const error = {
      errMsg: envID
        ? "request:fail douyin cloud downloadFile is unavailable"
        : `request:fail ${getDouyinCloudEnvIDName(taro)} is required for createCloud`,
    };
    option.fail?.(error as never);
    option.complete?.(error as never);
    return Promise.reject(error) as ReturnType<openCardTaro["downloadFile"]>;
  }

  const requestPromise = (async () => {
    await ensureDouyinLoginSession(taro);
    return new Promise<Taro.openCard.DownloadFileSuccessCallbackResult>(
      (resolve, reject) => {
        downloadFile.bind(cloud)({
          cloudPath: option.filePath ?? "",
          success: (result) => {
            console.log("[downloadFile] raw result:", JSON.stringify(result));
            const response: Taro.openCard.DownloadFileSuccessCallbackResult = {
              filePath: result.filePath,
              tempFilePath: result.tempFilePath,
              statusCode: 200,
              errMsg: result.errMsg,
            };
            option.success?.(response);
            option.complete?.(response);
            resolve(response);
          },
          fail: (result) => {
            console.log("[downloadFile] fail result:", result);
            const error = {
              errMsg: result.errMsg || "request:fail downloadFile error",
              errNo: result.errNo,
            };
            option.fail?.(error as never);
            option.complete?.(error as never);
            reject(error);
          },
        });
      },
    );
  })();

  return requestPromise as ReturnType<openCardTaro["downloadFile"]>;
};

export const isDouyinPreviewEnv = (taro: openCardTaro): boolean => {
  return getDouyinMicroappEnvType(taro) === "preview";
};
