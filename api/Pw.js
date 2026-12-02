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
      message: "GET only"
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

  // Required IDs
  const batch = batchId;
  const subject = subjectId;
  const schedule = scheduleId;

  let url;

  switch (action) {
    case "batch":
      url = BATCH_URL;
      break;

    case "details":
      if (!batch) {
        return res.status(400).json({
          error: "batchId required"
        });
      }

      url = `${BASE}/v3/batches/${batch}/details`;
      break;

    case "subject":
      if (!batch || !subjectSlug) {
        return res.status(400).json({
          error: "batchId and subjectSlug required"
        });
      }

      url =
        `${BASE}/v2/batches/${batch}` +
        `/subject/${subjectSlug}/topics` +
        `?page=${encodeURIComponent(page)}`;
      break;

    case "topic":
      if (!batch || !subjectSlug) {
        return res.status(400).json({
          error: "batchId and subjectSlug required"
        });
      }

      url =
        `${BASE}/v2/batches/${batch}` +
        `/subject/${subjectSlug}/contents` +
        `?page=${encodeURIComponent(page)}` +
        `&contentType=${encodeURIComponent(contentType)}` +
        `&tag=${encodeURIComponent(tag)}`;
      break;

    case "video-details":
      if (!batch || !subject || !schedule) {
        return res.status(400).json({
          error: "batchId, subjectId and scheduleId required"
        });
      }

      url =
        `${BASE}/v1/batches/${batch}` +
        `/subject/${subject}` +
        `/schedule/${schedule}/schedule-details`;
      break;

    case "slides":
      if (!batch || !subject || !schedule) {
        return res.status(400).json({
          error: "batchId, subjectId and scheduleId required"
        });
      }

      url =
        `${BASE}/v1/batches/${batch}` +
        `/subject/${subject}` +
        `/schedule/${schedule}/slides`;
      break;

    case "video":
      if (!batch || !subject || !schedule) {
        return res.status(400).json({
          error: "batchId, subjectId and scheduleId required"
        });
      }

      url =
        `${VIDEO_HOST}/master.m3u8` +
        `?b=${encodeURIComponent(batch)}` +
        `&s=${encodeURIComponent(subject)}` +
        `&l=${encodeURIComponent(schedule)}`;
      break;

    default:
      return res.status(400).json({
        error: "Invalid action",
        actions: [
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
      headers: {
        Accept: "application/json, */*",
        "User-Agent": "Mozilla/5.0"
      }
    });

    const data = await response.text();

    res.setHeader(
      "Content-Type",
      response.headers.get("content-type") ||
        "application/json"
    );

    res.setHeader("Cache-Control", "public, max-age=60");

    return res.status(response.status).send(data);

  } catch (error) {
    return res.status(502).json({
      success: false,
      error: error.message
    });
  }
};
