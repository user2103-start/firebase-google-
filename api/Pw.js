const BASE = "https://apipw.cc.cd";
const BATCH_URL = "https://rarestudy.github.io/rarestudy/batches.json";
const VIDEO_HOST = "https://1.lrnt5.workers.dev";

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "GET") {
    return res.status(405).json({
      success: false,
      message: "GET method only"
    });
  }

  const {
    action,
    batchId,
    subjectId,
    scheduleId,
    subjectSlug,
    page = "1",
    contentType = "videos",
    tag = ""
  } = req.query;

  let url;

  switch (action) {
    case "batch":
      url = BATCH_URL;
      break;

    case "details":
      if (!batchId) {
        return res.status(400).json({
          error: "batchId required"
        });
      }

      url = `${BASE}/v3/batches/${encodeURIComponent(batchId)}/details`;
      break;

    case "subject":
      if (!batchId || !subjectSlug) {
        return res.status(400).json({
          error: "batchId and subjectSlug required"
        });
      }

      url =
        `${BASE}/v2/batches/${encodeURIComponent(batchId)}` +
        `/subject/${encodeURIComponent(subjectSlug)}/topics` +
        `?page=${encodeURIComponent(page)}`;
      break;

    case "topic":
      if (!batchId || !subjectSlug) {
        return res.status(400).json({
          error: "batchId and subjectSlug required"
        });
      }

      url =
        `${BASE}/v2/batches/${encodeURIComponent(batchId)}` +
        `/subject/${encodeURIComponent(subjectSlug)}/contents` +
        `?page=${encodeURIComponent(page)}` +
        `&contentType=${encodeURIComponent(contentType)}` +
        `&tag=${encodeURIComponent(tag)}`;
      break;

    case "video-details":
      if (!batchId || !subjectId || !scheduleId) {
        return res.status(400).json({
          error: "batchId, subjectId and scheduleId required"
        });
      }

      url =
        `${BASE}/v1/batches/${encodeURIComponent(batchId)}` +
        `/subject/${encodeURIComponent(subjectId)}` +
        `/schedule/${encodeURIComponent(scheduleId)}/schedule-details`;
      break;

    case "slides":
      if (!batchId || !subjectId || !scheduleId) {
        return res.status(400).json({
          error: "batchId, subjectId and scheduleId required"
        });
      }

      url =
        `${BASE}/v1/batches/${encodeURIComponent(batchId)}` +
        `/subject/${encodeURIComponent(subjectId)}` +
        `/schedule/${encodeURIComponent(scheduleId)}/slides`;
      break;

    case "video":
      if (!batchId || !subjectId || !scheduleId) {
        return res.status(400).json({
          error: "batchId, subjectId and scheduleId required"
        });
      }

      url =
        `${VIDEO_HOST}/master.m3u8` +
        `?b=${encodeURIComponent(batchId)}` +
        `&s=${encodeURIComponent(subjectId)}` +
        `&l=${encodeURIComponent(scheduleId)}`;
      break;

    default:
      return res.status(400).json({
        success: false,
        message: "Invalid action",
        available: [
          "batch",
          "details",
          "subject",
          "topic",
          "video-details",
          "slides",
          "video"
        ]
      });
  }

  try {
    const response = await fetch(url, {
      method: "GET",
      redirect: "follow",
      headers: {
        Accept: "application/json, */*",
        "User-Agent": "Mozilla/5.0"
      }
    });

    const data = await response.text();
    const contentType =
      response.headers.get("content-type") || "";

    // Diagnostic information in response headers
    res.setHeader("X-Upstream-Status", String(response.status));
    res.setHeader("X-Upstream-Type", contentType);

    // Detect HTML security/block pages
    if (
      contentType.includes("text/html") ||
      data.includes("Sorry, you have been blocked")
    ) {
      return res.status(502).json({
        success: false,
        message: "Upstream returned an HTML security page",
        upstreamStatus: response.status,
        upstreamUrl: response.url,
        upstreamContentType: contentType,
        preview: data.slice(0, 250)
      });
    }

    // Forward the original upstream response
    res.setHeader(
      "Content-Type",
      contentType || "application/json"
    );

    res.setHeader("Cache-Control", "public, max-age=60");

    return res.status(response.status).send(data);

  } catch (error) {
    return res.status(502).json({
      success: false,
      message: "Proxy fetch failed",
      error: error.message
    });
  }
};
