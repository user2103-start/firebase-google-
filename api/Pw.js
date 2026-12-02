
const BASE = "https://omegax.in.net";

const ROUTES = {
  batches: "/api/pw/get-Batches.json",
  details: "/api/pw/v3/batches/{batch_id}/details",
  subjects: "/pw/subjects",
  chapters: "/pw/topics",
  notes: "/api/pw/v2/batches/{batch_id}/subject/{subject_id}/contents",
  lectures: "/api/pw/batch-service/v3/batch-subject-schedules/{batch_id}/subject/{subject_id}/contents",
  live: "/api/pw/v2/batches/{batch_id}/todays-schedule",
  lectureDetails: "/api/pw/get-lecture-details"
};

const ALLOWED_PARAMS = {
  batches: ["page", "limit", "search", "filter"],
  details: [],
  subjects: ["batch_id", "name", "_rsc"],
  chapters: [
    "batch_id", "subject_id",
    "subject_slug", "title", "_rsc"
  ],
  notes: ["tag", "contentType", "page", "limit"],
  lectures: ["skip", "limit", "contentType", "tagId"],
  live: ["batchId"],
  lectureDetails: [
    "batch_id", "subject_id", "Id", "topic_id"
  ]
};

function getParam(query, ...names) {
  for (const name of names) {
    const value = query[name];
    if (value !== undefined) {
      return Array.isArray(value) ? value[0] : value;
    }
  }
  return undefined;
}

function buildPath(action, query) {
  let path = ROUTES[action];

  if (action === "details") {
    const batchId = getParam(query, "batch_id", "batchId");
    if (!batchId) throw new Error("batch_id is required");
    path = path.replace("{batch_id}", encodeURIComponent(batchId));
  }

  if (action === "notes" || action === "lectures") {
    const batchId = getParam(query, "batch_id", "batchId");
    const subjectId = getParam(query, "subject_id", "subjectId");

    if (!batchId || !subjectId) {
      throw new Error("batch_id and subject_id are required");
    }

    path = path
      .replace("{batch_id}", encodeURIComponent(batchId))
      .replace("{subject_id}", encodeURIComponent(subjectId));
  }

  if (action === "live") {
    const batchId = getParam(query, "batch_id", "batchId");
    if (!batchId) throw new Error("batch_id is required");
    path = path.replace("{batch_id}", encodeURIComponent(batchId));
  }

  return path;
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      success: false,
      error: "GET method only"
    });
  }

  // Protect the proxy from public use.
  const proxyKey = process.env.PROXY_KEY;
  if (!proxyKey || req.headers["x-proxy-key"] !== proxyKey) {
    return res.status(401).json({
      success: false,
      error: "Unauthorized"
    });
  }

  const sid = process.env.OMX_SID;
  const deviceId = process.env.DEVICE_ID;

  if (!sid || !deviceId) {
    return res.status(500).json({
      success: false,
      error: "OMX_SID or DEVICE_ID is missing"
    });
  }

  const action = String(
    getParam(req.query, "action", "type") || ""
  ).toLowerCase();

  if (!ROUTES[action]) {
    return res.status(400).json({
      success: false,
      error: "Unknown API endpoint",
      available: Object.keys(ROUTES)
    });
  }

  try {
    const path = buildPath(action, req.query);
    const url = new URL(path, BASE);

    // Forward only approved parameters.
    for (const key of ALLOWED_PARAMS[action]) {
      const value = getParam(req.query, key);
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    }

    // For the live endpoint, batchId is part of its query.
    if (action === "live") {
      const batchId = getParam(req.query, "batch_id", "batchId");
      url.searchParams.set("batchId", String(batchId));
    }

    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        "Accept": "application/json, text/plain, */*",
        "User-Agent":
          "Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 Chrome/151.0.0.0 Mobile Safari/537.36",
        "Origin": BASE,
        "Referer": BASE + "/",
        "Cookie": `OMX_SID=${sid}`,
        "deviceId": deviceId
      }
    });

    const body = await response.text();

    res.setHeader(
      "Content-Type",
      response.headers.get("content-type") ||
        "application/json"
    );
    res.setHeader("Cache-Control", "no-store");

    return res.status(response.status).send(body);

  } catch (error) {
    return res.status(400).json({
      success: false,
      error: error.message
    });
  }
}
