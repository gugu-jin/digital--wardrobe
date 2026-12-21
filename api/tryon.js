const PROVIDER = String(process.env.TRYON_PROVIDER || 'fashn_api').toLowerCase();

function localServiceUrl() {
  const base = process.env.TRYON_LOCAL_URL;
  if (!base) {
    const error = new Error('TRYON_LOCAL_URL_NOT_CONFIGURED');
    error.statusCode = 503;
    throw error;
  }
  return base.replace(/\/$/, '') + '/tryon';
}

async function parseJson(response) {
  return response.json().catch(function() { return {}; });
}

async function runLocalProvider(body) {
  const headers = { 'Content-Type': 'application/json' };
  if (process.env.TRYON_LOCAL_TOKEN) {
    headers.Authorization = 'Bearer ' + process.env.TRYON_LOCAL_TOKEN;
  }

  const response = await fetch(localServiceUrl(), {
    method: 'POST',
    headers: headers,
    body: JSON.stringify({
      model_image: body.modelImage,
      garment_image: body.garmentImage,
      category: body.category || 'auto',
      mode: body.mode || 'balanced',
      num_samples: 1
    })
  });

  const data = await parseJson(response);
  const output = Array.isArray(data.output) ? data.output[0] : data.output;
  if (!response.ok || !output) {
    const error = new Error(data.message || data.error || data.detail || '本地试穿服务不可用');
    error.statusCode = response.status || 502;
    throw error;
  }
  return { id: data.id || 'local-' + Date.now(), output: output };
}

async function runFashnProvider(body, apiKey) {
  const runResponse = await fetch('https://api.fashn.ai/v1/run', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + apiKey,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model_name: 'tryon-v1.6',
      inputs: {
        model_image: body.modelImage,
        garment_image: body.garmentImage,
        category: body.category || 'auto',
        mode: 'balanced',
        output_format: 'jpeg',
        num_samples: 1
      }
    })
  });

  const runData = await parseJson(runResponse);
  if (!runResponse.ok || !runData.id) {
    const error = new Error(runData.message || runData.error || '无法创建试穿任务');
    error.statusCode = runResponse.status || 502;
    throw error;
  }

  const deadline = Date.now() + 55000;
  while (Date.now() < deadline) {
    await new Promise(function(resolve) { setTimeout(resolve, 1500); });
    const statusResponse = await fetch('https://api.fashn.ai/v1/status/' + encodeURIComponent(runData.id), {
      headers: { Authorization: 'Bearer ' + apiKey }
    });
    const statusData = await parseJson(statusResponse);

    if (statusData.status === 'completed' && statusData.output && statusData.output[0]) {
      return { id: runData.id, output: statusData.output[0] };
    }

    if (statusData.status === 'failed') {
      const error = new Error(statusData.error && (statusData.error.message || statusData.error.name)
        ? (statusData.error.message || statusData.error.name)
        : '虚拟试穿生成失败');
      error.statusCode = 502;
      throw error;
    }
  }

  const error = new Error('生成时间较长，请稍后重试');
  error.statusCode = 504;
  throw error;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: '只支持 POST 请求' });
  }

  const apiKey = process.env.FASHN_API_KEY;
  if (PROVIDER === 'fashn_api' && !apiKey) {
    return res.status(503).json({
      error: 'FASHN_API_KEY_NOT_CONFIGURED',
      message: '在线 Demo 还没有配置 FASHN_API_KEY，或者将 TRYON_PROVIDER 设置为 local'
    });
  }

  const body = req.body || {};
  const modelImage = body.modelImage;
  const garmentImage = body.garmentImage;

  if (typeof modelImage !== 'string' || typeof garmentImage !== 'string' || !modelImage || !garmentImage) {
    return res.status(400).json({
      error: 'MISSING_IMAGES',
      message: '请同时上传人物照片和衣物图片'
    });
  }

  if (modelImage.length > 7000000 || garmentImage.length > 7000000) {
    return res.status(413).json({
      error: 'IMAGE_TOO_LARGE',
      message: '图片太大，请压缩后重试'
    });
  }

  if (PROVIDER !== 'local' && PROVIDER !== 'fashn_api') {
    return res.status(500).json({
      error: 'UNKNOWN_TRYON_PROVIDER',
      message: 'TRYON_PROVIDER 只支持 fashn_api 或 local'
    });
  }

  try {
    const result = PROVIDER === 'local'
      ? await runLocalProvider(body)
      : await runFashnProvider(body, apiKey);

    return res.status(200).json({
      id: result.id,
      output: result.output,
      status: 'completed',
      provider: PROVIDER
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      error: PROVIDER === 'local' ? 'LOCAL_TRYON_FAILED' : 'FASHN_TRYON_FAILED',
      message: error.message || '试穿服务暂时不可用'
    });
  }
};
