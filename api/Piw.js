export default async function handler(req, res) {
  const OMX_SID = '8ea51de5f6f7977ffdd0f78d4533cb72a9a767016685652f';
  const DEVICE_ID = process.env.DEVICE_ID || 'YOUR_DEVICE_ID';

  const target = req.query.url;
  if (!target) {
    return res.status(400).json({ error: 'url query param required' });
  }

  try {
    const upstream = await fetch(target, {
      headers: {
        'Cookie': `omx_sid=${OMX_SID}`,
        'User-Agent': 'Mozilla/5.0 (Linux; Android 14; TECNO KL4) AppleWebKit/537.36 Chrome/157.0.8103.50 Mobile Safari/537.36',
        'Accept': '*/*',
        'x-device-id': DEVICE_ID,
        'rsc': target.includes('/pw/') ? '1' : '',
        'next-router-prefetch': target.includes('/pw/') ? '1' : '',
      },
    });

    res.status(upstream.status);
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/json');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.send(Buffer.from(await upstream.arrayBuffer()));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
