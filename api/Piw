// api/proxy.js
export default async function handler(req, res) {
  // ===== CONFIG — yahan apni values daalo =====
  const OMX_SID = '8ea51de5f6f7977ffdd0f78d4533cb72a9a767016685652f';
  const DEVICE_ID = '937f5778221645b04212d50af06e6560';
  const TARGET = 'https://omegax.in.net';

  try {
    // Original path + query reconstruct karo
    const path = req.url.startsWith('/api/proxy') 
      ? req.url.slice('/api/proxy'.length) || '/' 
      : req.url;
    
    const targetUrl = `${TARGET}${path}`;
    const isRsc = path.startsWith('/pw/');

    // Base headers (har request me)
    const headers = {
      'Cookie': `omx_sid=${OMX_SID}`,
      'User-Agent': 'Mozilla/5.0 (Linux; Android 14; TECNO KL4 Build/UP1A.231005.007) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.8103.50 Mobile Safari/537.36',
      'Accept': '*/*',
      'Accept-Language': 'en-US,en;q=0.9',
      'Accept-Encoding': 'gzip, deflate, br',
      'x-device-id': DEVICE_ID,   // ← exact naam yahan daalo
    };

    // RSC headers sirf /pw/* ke liye
    if (isRsc) {
      const urlObj = new URL(path, 'https://x');
      const query = Object.fromEntries(urlObj.searchParams);
      const referer = `${TARGET}${urlObj.pathname}?${urlObj.searchParams.toString()}`;

      headers['rsc'] = '1';
      headers['next-router-prefetch'] = '1';
      headers['next-url'] = urlObj.pathname;
      headers['Referer'] = referer;

      // next-router-state-tree — simple build
      const segs = urlObj.pathname.split('/').filter(Boolean);
      const tree = JSON.stringify([
        '',
        {
          children: [
            'pw',
            {
              children: [
                segs.slice(1).map(s => [
                  s,
                  { children: ['__PAGE__?' + JSON.stringify(query), {}] }
                ])
              ]
            }
          ]
        }
      ]);
      headers['next-router-state-tree'] = encodeURIComponent(tree);
    }

    // Forward request to omegax
    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers,
      body: ['GET', 'HEAD'].includes(req.method) ? undefined : JSON.stringify(req.body),
    });

    // Response body + headers forward
    const body = Buffer.from(await upstream.arrayBuffer());
    res.status(upstream.status);
    upstream.headers.forEach((v, k) => {
      if (!['content-encoding', 'content-length', 'transfer-encoding', 'connection'].includes(k.toLowerCase())) {
        res.setHeader(k, v);
      }
    });
    res.send(body);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
