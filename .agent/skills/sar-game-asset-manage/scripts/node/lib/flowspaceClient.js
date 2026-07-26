const fetch = require('node-fetch');

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithTimeout(url, options, timeout) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeoutId);
  }
}

async function startWorkflow({ baseUrl, workflowId, apiKey, params }) {
  const response = await fetchWithTimeout(
    `${baseUrl}/flowspace/api/workflow/call_workflow`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        workflowId,
        apiKey,
        params,
      }),
    },
    30000
  );

  if (!response.ok) {
    throw new Error(`Failed to start Flowspace task: ${response.statusText}`);
  }

  const data = await response.json();
  if (data.code !== 200 || !data.data?.taskId) {
    throw new Error(`Invalid Flowspace response: ${JSON.stringify(data)}`);
  }

  return data.data.taskId;
}

// 只返回 Flowspace 原始任务数据，状态解释集中在 runWorkflow 中处理。
async function pollTask({ baseUrl, taskId }) {
  const response = await fetchWithTimeout(
    `${baseUrl}/flowspace/api/workflow/get_task?id=${taskId}`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    },
    30000
  );

  if (!response.ok) {
    throw new Error(`Failed to poll Flowspace task: ${response.statusText}`);
  }

  const data = await response.json();
  if (data.code !== 200) {
    throw new Error(`Invalid poll response: ${JSON.stringify(data)}`);
  }

  return data.data;
}

function extractNodeTosUrl(taskData, responseNode) {
  const url = taskData.result?.nodeResults?.[responseNode]?.tosUrl;
  if (!url) {
    throw new Error(`URL not found in task result at node: ${responseNode}.`);
  }
  return url;
}

function extractNodeTosUrls(taskData, responseNodes) {
  const result = {};
  for (const [key, responseNode] of Object.entries(responseNodes)) {
    result[key] = extractNodeTosUrl(taskData, responseNode);
  }
  return result;
}

async function waitForWorkflow({ baseUrl, timeoutSeconds, taskId, onDone }) {
  const pollInterval = 2000;
  const maxPolls = Math.floor(timeoutSeconds * 1000 / pollInterval);

  for (let i = 0; i < maxPolls; i++) {
    await sleep(pollInterval);

    const taskData = await pollTask({ baseUrl, taskId });
    const status = taskData.result?.status;

    if (status === 'done') {
      return onDone(taskData);
    }

    if (status === 'failed') {
      // 保留原始 result，便于上层失败日志定位具体 workflow 节点问题。
      const error = new Error(`Flowspace task ${taskId} failed.`);
      error.taskId = taskId;
      error.result = taskData.result;
      throw error;
    }
  }

  throw new Error(`Flowspace task ${taskId} timed out after ${timeoutSeconds} seconds.`);
}

// 封装 Flowspace 启动和轮询；调用方只关心最终 responseNode 对应的 tosUrl。
async function runWorkflow({ baseUrl, timeoutSeconds, workflowId, apiKey, params, responseNode }) {
  const taskId = await startWorkflow({ baseUrl, workflowId, apiKey, params });
  return waitForWorkflow({
    baseUrl,
    timeoutSeconds,
    taskId,
    onDone: (taskData) => ({
      taskId,
      sourceImageUrl: extractNodeTosUrl(taskData, responseNode),
    }),
  });
}

// 多输出版本，用于同时上传普通图、透明图等同一 workflow 的多个产物。
async function runWorkflowOutputs({ baseUrl, timeoutSeconds, workflowId, apiKey, params, responseNodes }) {
  const taskId = await startWorkflow({ baseUrl, workflowId, apiKey, params });
  return waitForWorkflow({
    baseUrl,
    timeoutSeconds,
    taskId,
    onDone: (taskData) => ({
      taskId,
      sourceUrls: extractNodeTosUrls(taskData, responseNodes),
    }),
  });
}

module.exports = {
  runWorkflow,
  runWorkflowOutputs,
};
