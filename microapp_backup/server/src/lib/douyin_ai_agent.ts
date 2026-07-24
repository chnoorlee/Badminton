const DOUYIN_AI_AGENT_API_URL = 'https://aihub.douyin.com/api/ai_platform/gateway_ingress/chat_outer';

export interface DouyinAIAgentFile {
  file_name: string;
  file_type: number;
  file_url: string;
}

export interface DouyinAIAgentMessageBaseResp {
  status_code: number;
  status_msg: string;
}

export interface DouyinAIAgentMessageMultiContentItem {
  type: number;
  file?: DouyinAIAgentFile;
}

export interface DouyinAIAgentMessageEvent {
  conversation_id?: string;
  message_id?: string;
  created_at?: number;
  message?: string;
  err_msg?: string;
  eof?: boolean;
  type?: number;
  seg_finish?: boolean;
  multi_content?: DouyinAIAgentMessageMultiContentItem[];
  trace_id?: string;
  BaseResp?: DouyinAIAgentMessageBaseResp;
}

export interface DouyinAIAgentResultPayload {
  output?: string;
  reason?: string;
  [key: string]: unknown;
}

export interface DouyinAIAgentResponse {
  result?: string;
  message_event_list?: DouyinAIAgentMessageEvent[];
  BaseResp?: DouyinAIAgentMessageBaseResp;
}

export interface DouyinAIAgentRequest {
  agent_id: string;
  user_id: string;
  tenant_id: string;
  file?: DouyinAIAgentFile[];
  query?: string;
  open_id?: string;
  conversation_id?: string;
  biz_context?: Record<string, unknown>;
}

export interface CallDouyinAIAgentOptions {
  apiKey: string;
  agent_id: string;
  user_id: string;
  tenant_id: string;
  file?: DouyinAIAgentFile[];
  query?: string;
  openid?: string;
  openId?: string;
  open_id?: string;
  conversation_id?: string;
  biz_context?: Record<string, unknown>;
  channel?: string;
  endpoint?: string;
  logid?: string;
}

export interface ParsedDouyinAIAgentResponse extends DouyinAIAgentResponse {
  parsed_result: DouyinAIAgentResultPayload | null;
  final_output: string;
  final_reason: string;
  conversation_id: string;
}

function buildDefaultOpenId(agentId: string, userId: string, channel: string): string {
  return `${agentId}_${channel}_${userId}`;
}

function getRequiredApiKey(apiKey: string): string {
  if (!apiKey) {
    throw new Error('抖音 AI Agent 调用失败：apiKey 不能为空');
  }
  return apiKey;
}

function normalizeRequestBody(options: CallDouyinAIAgentOptions): DouyinAIAgentRequest {
  const explicitOpenId = options.openid || options.openId || options.open_id;
  const generatedOpenId = options.channel ? buildDefaultOpenId(options.agent_id, options.user_id, options.channel) : undefined;
  const openId = explicitOpenId || generatedOpenId;

  return {
    agent_id: options.agent_id,
    user_id: options.user_id,
    tenant_id: options.tenant_id,
    file: options.file ?? [],
    query: options.query,
    open_id: openId,
    conversation_id: options.conversation_id,
    biz_context: options.biz_context,
  };
}

function validateRequestBody(body: DouyinAIAgentRequest): void {
  if (!body.agent_id) {
    throw new Error('抖音 AI Agent 调用失败：agent_id 不能为空');
  }
  if (!body.user_id) {
    throw new Error('抖音 AI Agent 调用失败：user_id 不能为空');
  }
  if (!body.tenant_id) {
    throw new Error('抖音 AI Agent 调用失败：tenant_id 不能为空');
  }
  if (!body.query && (!body.file || body.file.length === 0)) {
    throw new Error('抖音 AI Agent 调用失败：query 和 file 不能同时为空');
  }
}

function maskApiKey(apiKey: string): string {
  if (apiKey.length <= 8) {
    return '***';
  }
  return `${apiKey.slice(0, 4)}***${apiKey.slice(-4)}`;
}

function safeParseAgentResult(result?: string): DouyinAIAgentResultPayload | null {
  if (!result) {
    return null;
  }

  try {
    const parsed = JSON.parse(result) as DouyinAIAgentResultPayload;
    return typeof parsed === 'object' && parsed !== null ? parsed : null;
  } catch (error: unknown) {
    console.warn('[DouyinAIAgent] 解析 result JSON 失败，将保留原始字符串:', error);
    return null;
  }
}

function extractFinalOutput(
  response: DouyinAIAgentResponse,
  parsedResult: DouyinAIAgentResultPayload | null,
): { finalOutput: string; finalReason: string; conversationId: string } {
  const messageEvents = response.message_event_list ?? [];
  const lastMessageEvent = [...messageEvents].reverse().find((item) => Boolean(item.message || item.conversation_id));

  return {
    finalOutput: parsedResult?.output || lastMessageEvent?.message || '',
    finalReason: parsedResult?.reason || '',
    conversationId: lastMessageEvent?.conversation_id || '',
  };
}

async function buildAgentErrorMessage(response: Response, payloadText: string): Promise<string> {
  if (response.status === 401) {
    return `抖音 AI Agent 认证失败: ${payloadText || response.statusText}`;
  }
  if (response.status === 403) {
    return `抖音 AI Agent 权限不足: ${payloadText || response.statusText}`;
  }
  if (response.status === 429) {
    return `抖音 AI Agent 请求频率过高: ${payloadText || response.statusText}`;
  }
  if (response.status >= 500) {
    return `抖音 AI Agent 服务端错误: ${payloadText || response.statusText}`;
  }

  return `抖音 AI Agent 请求失败: ${response.status} ${response.statusText}${payloadText ? ` - ${payloadText}` : ''}`;
}

/**
 * 调用抖音 AI 平台 Agent / workflow 非流式对话接口。
 * `apiKey`、`agent_id`、`tenant_id`、`user_id` 都必须由调用方显式传入；`user_id` 应优先按运行时实际用户上下文透传。
 * `open_id` 优先使用显式传入的 `openid/openId/open_id`；仅在缺失且提供了 `channel` 时才按规则自动拼接。
 */
export async function callDouyinAIAgent(
  options: CallDouyinAIAgentOptions,
): Promise<ParsedDouyinAIAgentResponse> {
  const apiKey = getRequiredApiKey(options.apiKey);
  const requestBody = normalizeRequestBody(options);
  const endpoint = options.endpoint || DOUYIN_AI_AGENT_API_URL;

  validateRequestBody(requestBody);

  const headers: Record<string, string> = {
    'api-key': apiKey,
    'Content-Type': 'application/json',
  };
  if (options.logid) {
    headers['x-tt-logid'] = options.logid;
  }

  console.log('[DouyinAIAgent] POST', endpoint);
  console.log('[DouyinAIAgent] Headers:', {
    'api-key': maskApiKey(apiKey),
    'Content-Type': 'application/json',
    ...(options.logid ? { 'x-tt-logid': options.logid } : {}),
  });
  console.log('[DouyinAIAgent] Body:', JSON.stringify(requestBody).slice(0, 1000));

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(requestBody),
    });
  } catch (error: unknown) {
    console.error('[DouyinAIAgent] 网络请求失败:', error);
    if (error instanceof Error && error.name === 'TypeError' && /fetch failed|NetworkError/.test(error.message)) {
      throw new Error('抖音 AI Agent 网络连接失败，请检查网络连接和接口地址是否正确');
    }
    throw error;
  }

  const payloadText = await response.text();
  if (!response.ok) {
    throw new Error(await buildAgentErrorMessage(response, payloadText));
  }

  let data: DouyinAIAgentResponse;
  try {
    data = JSON.parse(payloadText) as DouyinAIAgentResponse;
  } catch (error: unknown) {
    console.error('[DouyinAIAgent] 响应 JSON 解析失败:', error);
    throw new Error(`抖音 AI Agent 响应解析失败: ${payloadText}`);
  }

  const statusCode = data.BaseResp?.status_code;
  const statusMsg = data.BaseResp?.status_msg || '';
  if (statusCode !== undefined && statusCode !== 0) {
    throw new Error(`抖音 AI Agent 业务返回失败: ${statusMsg || '未知错误'} (${statusCode})`);
  }

  const parsedResult = safeParseAgentResult(data.result);
  const { finalOutput, finalReason, conversationId } = extractFinalOutput(data, parsedResult);

  console.log('[DouyinAIAgent] Response:', JSON.stringify(data).slice(0, 1000));

  return {
    ...data,
    parsed_result: parsedResult,
    final_output: finalOutput,
    final_reason: finalReason,
    conversation_id: conversationId,
  };
}
