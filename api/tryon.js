module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: '只支持 POST 请求' });
  }

  const apiKey = process.env.FASHN_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'FASHN_API_KEY_NOT_CONFIGURED',
      message: '在线 Demo 还没有配置 FASHN_API_KEY'
    });
  }

  const body = req.body || {};
  const modelImage = body.modelImage;
  const garmentImage = body.garmentImage;

  if (!modelImage || !garmentImage) {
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

  try {
    const runResponse = await fetch('https://api.fashn.ai/v1/run', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model_name: 'tryon-v1.6',
        inputs: {
          model_image: modelImage,
          garment_image: garmentImage,
          category: body.category || 'auto',
          mode: 'balanced',
          output_format: 'jpeg',
          num_samples: 1
        }
      })
    });

    const runData = await runResponse.json();
    if (!runResponse.ok || !runData.id) {
      return res.status(runResponse.status || 502).json({
        error: 'FASHN_RUN_FAILED',
        message: runData.message || runData.error || '无法创建试穿任务'
      });
    }

    const deadline = Date.now() + 55000;
    let statusData = null;

    while (Date.now() < deadline) {
      await new Promise(function(resolve) { setTimeout(resolve, 1500); });
      const statusResponse = await fetch('https://api.fashn.ai/v1/status/' + encodeURIComponent(runData.id), {
        headers: { Authorization: 'Bearer ' + apiKey }
      });
      statusData = await statusResponse.json();

      if (statusData.status === 'completed' && statusData.output && statusData.output[0]) {
        return res.status(200).json({
          id: runData.id,
          output: statusData.output[0],
          status: 'completed'
        });
      }

      if (statusData.status === 'failed') {
        return res.status(502).json({
          error: 'FASHN_PREDICTION_FAILED',
          message: statusData.error && (statusData.error.message || statusData.error.name)
            ? (statusData.error.message || statusData.error.name)
            : '虚拟试穿生成失败'
        });
      }
    }

    return res.status(504).json({
      error: 'FASHN_TIMEOUT',
      message: '生成时间较长，请稍后重试'
    });
  } catch (error) {
    return res.status(500).json({
      error: 'TRYON_SERVER_ERROR',
      message: '试穿服务暂时不可用'
    });
  }
};