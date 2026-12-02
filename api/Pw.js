
const BASE = "https://omegax.in.net";

const BATCH = "698ad3519549b300a5e1cc6a";
const SUBJECT = "69b5698ee506a608ee297ed1";
const TAG = "69b571ed5582e24e8c2c3361";

const ALLOWED = {
  batches: "/api/pw/get-Batches.json",
  details: `/api/pw/v3/batches/${BATCH}/details`,
  subjects: "/pw/subjects",
  chapters: "/pw/topics",
  notes: `/api/pw/v2/batches/${BATCH}/subject/${SUBJECT}/contents`,
  lectures: `/api/pw/batch-service/v3/batch-subject-schedules/${BATCH}/subject/${SUBJECT}/contents`,
  live: `/api/pw/v2/batches/${BATCH}/todays-schedule`,
  video: "/api/pw/get-video-url",
  lectureDetails: "/api/pw/get-lecture-details"
};

const DEFAULTS = {
  batches: {
    page: "1",
    limit: "10",
    search: "",
    filter: "all"
  },
  subjects: {
    batch_id: BATCH,
    name: "Arjuna JEE 2027",
    _rsc: "BnNdFpyEz9DSnwGc"
  },
  chapters: {
    batch_id: BATCH,
    subject_id: SUBJECT,
    subject_slug: "physics-by-rajwant-singh-sir-964222",
    title: "Physics By Rajwant Singh Sir",
    _rsc: "tSlHRxEOc-4FQMD-"
  },
  notes: {
    tag: TAG,
    contentType: "notes",
    page: "1",
    limit: "1000"
  },
  lectures: {
    skip: "0",
    limit: "100",
    contentType: "LECTURES",
    tagId: TAG
  },
  live: {
    batchId: BATCH
  },
  video: {
    bid: BATCH,
    batchId: BATCH,
    sid: SUBJECT,
    subjectId: SUBJECT,
    urlType: "penpencilvdo"
  },
  lectureDetails: {
    batch_id: BATCH,
    subject_id: SUBJECT
  }
};

// Only allow known query parameters.
// This prevents the proxy from becoming an unrestricted URL proxy.
const PARAMS = {
  batches: ["page", "limit", "search", "filter"],
  subjects: ["batch_id", "name", "_rsc"],
  chapters: [
    "batch_id", "subject_id", "subject_slug",
    "title", "_rsc"
  ],
  notes: ["tag", "contentType", "page", "limit"],
  lectures: ["skip", "limit", "contentType", "tagId"],
  live: ["batchId"],
  video: [
    "bid", "batchId", "sid", "subjectId",
    "lectureId", "childId", "vid", "videoId",
    "scheduleId", "tid", "topicId", "title",
    "poster", "urlType"
  ],
  lectureDetails: [
    "batch_id", "subject_id", "Id", "topic_id"
  ]
};

function getValue(value) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      success: false,
      message: "GET method only"
    });
  }

  const type = String(getValue(req.query.type) || "")
    .toLowerCase();

  if (!ALLOWED[type]) {
    return res.status(400).json({
      success: false,
      message: "Invalid type",
      available: Object.keys(ALLOWED)
    });
  }

  const sid = process.env.OMX_SID;
  const deviceId = process.env.DEVICE_ID;

  if (!sid || !deviceId) {
    return res.status(500).json({
      success: false,
      message: "Missing environment variables"
    });
  }

  const params = new URLSearchParams(
    DEFAULTS[type] || {}
  );

  for (const key of PARAMS[type]) {
    const value = getValue(req.query[key]);

    if (value !== undefined) {
      params.set(key, String(value));
    }
  }

  const url = new URL(ALLOWED[type], BASE);
  url.search = params.toString();

  try {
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

    const contentType =
      response.headers.get("content-type") ||
      "application/json";

    const body = await response.text();

    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "no-store");

    return res.status(response.status).send(body);

  } catch (error) {
    return res.status(502).json({
      success: false,
      message: "Upstream request failed",
      error: error.message
    });
  }
}
  
