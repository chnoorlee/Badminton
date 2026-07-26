import { requestRaw } from "./network-raw-request";

type DouyinLoginAuth = {
  accessToken: string;
  openId: string;
  expireAt: number;
};

type DouyinCode2TokenResponse = {
  access_token?: string;
  open_id?: string;
  expire_in?: number;
  base_resp?: {
    status_code?: number;
    status_message?: string;
  };
};

const DOUYIN_LOGIN_EXPIRE_BUFFER_MS = 5 * 60 * 1000;

let cachedLoginAuth: DouyinLoginAuth | null = null;
let pendingLoginAuthPromise: Promise<DouyinLoginAuth> | null = null;

const getHeaderValueIgnoreCase = (
  header: Record<string, unknown> | undefined,
  key: string,
): string => {
  if (!header) {
    return "";
  }

  const matchedKey = Object.keys(header).find(
    (currentKey) => currentKey.toLowerCase() === key.toLowerCase(),
  );
  if (!matchedKey) {
    return "";
  }

  const value = header[matchedKey];
  return typeof value === "string" ? value.trim() : "";
};

const isLoginAuthValid = (
  auth: DouyinLoginAuth | null,
): auth is DouyinLoginAuth => {
  return Boolean(auth && auth.expireAt > Date.now());
};

export const mergeCachedDouyinLoginHeaders = (
  header?: Record<string, unknown>,
): Record<string, unknown> | undefined => {
  const auth = cachedLoginAuth;
  if (isLoginAuthValid(auth)) {
    return {
      ...header,
      OpenId: auth.openId,
      Authorization: `Bearer ${auth.accessToken}`,
    };
  }

  return header;
};

const persistLoginAuth = (auth: DouyinLoginAuth) => {
  cachedLoginAuth = auth;
};

export const clearDouyinLoginAuth = () => {
  cachedLoginAuth = null;
  pendingLoginAuthPromise = null;
};

const loginByDouyinRuntime = (taro: openCardTaro) =>
  new Promise<string>((resolve, reject) => {
    if (!taro.login) {
      reject(new Error("taro.login is unavailable"));
      return;
    }

    taro.login({
      success: (result) => {
        if (!result.code) {
          reject(new Error(result.errMsg || "taro.login returned empty code"));
          return;
        }
        resolve(result.code);
      },
      fail: (result) => {
        reject(new Error(result.errMsg || "taro.login failed"));
      },
    });
  });

const fetchLoginAuthByCode = async (
  taro: openCardTaro,
  code: string,
): Promise<DouyinLoginAuth> => {
  const response = await requestRaw<DouyinCode2TokenResponse>(taro, {
    url: "/dy_code2token",
    method: "POST",
    header: {
      "Content-Type": "application/json",
    },
    data: { code },
  });

  const result = response.data || {};
  const statusCode = result.base_resp?.status_code ?? -1;
  const statusMessage =
    result.base_resp?.status_message || "dy_code2token failed";
  const responseHeader = response.header as Record<string, unknown> | undefined;
  const ttLogId = getHeaderValueIgnoreCase(responseHeader, "x-tt-logid");
  const ttEnv = getHeaderValueIgnoreCase(responseHeader, "x-tt-env");

  if (
    statusCode !== 0 ||
    !result.access_token ||
    !result.open_id ||
    !result.expire_in
  ) {
    const extraMessages = [
      ttLogId ? `x-tt-logid: ${ttLogId}` : "",
      ttEnv ? `x-tt-env: ${ttEnv}` : "",
    ].filter(Boolean);
    const errorMessage =
      extraMessages.length > 0
        ? `${statusMessage} (${extraMessages.join(", ")})`
        : statusMessage;
    console.error("[dy_code2token] request failed:", errorMessage, result);
    throw new Error(errorMessage);
  }

  const expireInMs = result.expire_in * 1000;
  const expireAt =
    Date.now() +
    Math.max(expireInMs - DOUYIN_LOGIN_EXPIRE_BUFFER_MS, 60 * 1000);

  return {
    accessToken: result.access_token,
    openId: result.open_id,
    expireAt,
  };
};

const getDouyinLoginAuth = async (
  taro: openCardTaro,
): Promise<DouyinLoginAuth> => {
  const currentLoginAuth = cachedLoginAuth ?? null;
  if (isLoginAuthValid(currentLoginAuth)) {
    return currentLoginAuth;
  }

  if (pendingLoginAuthPromise) {
    return pendingLoginAuthPromise;
  }

  pendingLoginAuthPromise = (async () => {
    const code = await loginByDouyinRuntime(taro);
    const auth = await fetchLoginAuthByCode(taro, code);
    persistLoginAuth(auth);
    return auth;
  })();

  try {
    return await pendingLoginAuthPromise;
  } finally {
    pendingLoginAuthPromise = null;
  }
};

const createLoginHeaders = async (
  taro: openCardTaro,
  header?: Record<string, unknown>,
) => {
  try {
    const auth = await getDouyinLoginAuth(taro);
    return {
      ...header,
      OpenId: auth.openId,
      Authorization: `Bearer ${auth.accessToken}`,
    };
  } catch (err) {
    return header;
  }
};

const createRequestHeaders = async (
  taro: openCardTaro,
  header?: Record<string, unknown>,
): Promise<Record<string, unknown> | undefined> => {
  try {
    const cachedHeader = mergeCachedDouyinLoginHeaders(header);
    if (cachedHeader !== header) {
      return cachedHeader;
    }
    return createLoginHeaders(taro, header);
  } catch (err) {
    return header;
  }
};

export const requestByDouyinLogin = (
  taro: openCardTaro,
  option: OpenCardRequestOption<any, any>,
): Promise<OpenCardRequestSuccessResult<any>> => {
  return (async () => {
    const method = option.method ?? "GET";
    const header = await createRequestHeaders(taro, option.header);
    const { url, data, ...rest } = option;

    return requestRaw(taro, {
      ...rest,
      url,
      method,
      header,
      data,
    });
  })();
};

export function createUploadOption(
  option: OpenCardUploadFileOption & { fileName?: string },
) {
  if (option.url.startsWith("http://") || option.url.startsWith("https://")) {
    return option;
  }

  return {
    ...option,
    url: UPLOAD_URL,
    name: "file",
    formData: {
      ...option.formData,
      path: `/workspace/tmp/${(option.fileName ?? "").replace(/^\//, "")}`,
    },
  } as OpenCardUploadFileOption;
}

export async function uploadByDouyinLogin(
  taro: openCardTaro,
  option: OpenCardUploadFileOption,
  needLogin = true,
) {
  const requestPromise =
    (async (): Promise<Taro.openCard.UploadFileSuccessCallbackResult> => {
      if (needLogin) {
        const header = await createLoginHeaders(taro, option.header);
        option.header = header;
      }

      return new Promise<Taro.openCard.UploadFileSuccessCallbackResult>(
        (resolve, reject) => {
          taro.uploadFile({
            ...createUploadOption(option),
            success: (result) => {
              option.success?.(result);
              option.complete?.(result);
              resolve(result);
            },
            fail: (result) => {
              option.fail?.(result as never);
              option.complete?.(result as never);
              reject(result);
            },
          });
        },
      );
    })();

  return requestPromise as ReturnType<openCardTaro["uploadFile"]>;
}

export function createDownloadOption(option: OpenCardDownloadFileOption) {
  if (option.url.startsWith("http://") || option.url.startsWith("https://")) {
    return option;
  }

  return {
    ...option,
    url: `${DOWNLOAD_URL}/workspace/tmp/${(option.filePath ?? "").replace(/^\//, "")}`,
    filePath: undefined,
  } as OpenCardDownloadFileOption;
}

export async function downloadByDouyinLogin(
  taro: openCardTaro,
  option: OpenCardDownloadFileOption,
  needLogin = true,
) {
  const requestPromise =
    (async (): Promise<Taro.openCard.DownloadFileSuccessCallbackResult> => {
      if (needLogin) {
        const header = await createLoginHeaders(taro, option.header);
        option.header = header;
      }

      return new Promise<Taro.openCard.DownloadFileSuccessCallbackResult>(
        (resolve, reject) => {
          taro.downloadFile({
            ...createDownloadOption(option),
            success: (result) => {
              option.success?.(result);
              option.complete?.(result);
              resolve(result);
            },
            fail: (result) => {
              option.fail?.(result as never);
              option.complete?.(result as never);
              reject(result);
            },
          });
        },
      );
    })();

  return requestPromise as ReturnType<openCardTaro["downloadFile"]>;
}
