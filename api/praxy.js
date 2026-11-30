const BASE = "https://missionjeet.site";

module.exports = async (req, res) => {
  // CORS
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Accept");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const q = req.query || {};

  const action = String(q.action || "");
  const course_id = String(q.course_id || "");
  const tab_id = String(q.tab_id || "");
  const folder_id = String(q.folder_id ?? "0");
  const limit = String(q.limit ?? "100");
  const content_id = String(q.content_id || "");
  const test_id = String(q.test_id || "");
  const attempt_mode = String(q.attempt_mode || "practice").trim();

  try {
    let url;
    let method = "GET";
    let body;

    switch (action) {
      case "batches": {
        url = `${BASE}/batches.json`;
        break;
      }

      case "overview": {
        if (!course_id) {
          return res.status(400).json({
            success: false,
            message: "course_id is required"
          });
        }

        const params = new URLSearchParams({
          action: "overview",
          course_id
        });

        url = `${BASE}/api.php?${params}`;
        break;
      }

      case "content": {
        if (!course_id || !tab_id) {
          return res.status(400).json({
            success: false,
            message: "course_id and tab_id are required"
          });
        }

        const params = new URLSearchParams({
          action: "content",
          course_id,
          tab_id,
          folder_id,
          limit
        });

        url = `${BASE}/api.php?${params}`;
        break;
      }

      case "media": {
        if (!course_id || !content_id) {
          return res.status(400).json({
            success: false,
            message: "course_id and content_id are required"
          });
        }

        const params = new URLSearchParams({
          content_id,
          course_id
        });

        url = `${BASE}/mj.php?${params}`;
        break;
      }

      case "test_instructions": {
        if (!test_id) {
          return res.status(400).json({
            success: false,
            message: "test_id is required"
          });
        }

        if (!["live", "practice"].includes(attempt_mode)) {
          return res.status(400).json({
            success: false,
            message: "attempt_mode must be live or practice"
          });
        }

        const params = new URLSearchParams({
          action: "test_instructions",
          test_id,
          attempt_mode
        });

        url = `${BASE}/api.php?${params}`;
        break;
      }

      case "test_data": {
        if (!test_id) {
          return res.status(400).json({
            success: false,
            message: "test_id is required"
          });
        }

        if (!["live", "practice"].includes(attempt_mode)) {
          return res.status(400).json({
            success: false,
            message: "attempt_mode must be live or practice"
          });
        }

        const params = new URLSearchParams({
          action: "test_data",
          test_id,
          attempt_mode
        });

        url = `${BASE}/api.php?${params}`;
        break;
      }

      case "test_submit": {
        if (req.method !== "POST") {
          return res.status(405).json({
            success: false,
            message: "Use POST method for test_submit"
          });
        }

        url = `${BASE}/api.php?action=test_submit`;
        method = "POST";

        body =
          typeof req.body === "string"
            ? req.body
            : JSON.stringify(req.body || {});

        break;
      }

      case "test_result": {
        if (!test_id) {
          return res.status(400).json({
            success: false,
            message: "test_id is required"
          });
        }

        const params = new URLSearchParams({
          action: "test_result",
          test_id
        });

        url = `${BASE}/api.php?${params}`;
        break;
      }

      // NEW: Test Solution API
      case "test_solution": {
        if (!test_id) {
          return res.status(400).json({
            success: false,
            message: "test_id is required"
          });
        }

        const params = new URLSearchParams({
          action: "test_solution",
          test_id
        });

        url = `${BASE}/api.php?${params}`;
        break;
      }

      case "live": {
        if (!q.batchid) {
          return res.status(400).json({
            success: false,
            message: "batchid is required"
          });
        }

        const params = new URLSearchParams({
          batchid: String(q.batchid)
        });

        url =
          `http://platform.studyparcham.in/api/missionjeet/live?${params}`;

        break;
      }

      default: {
        return res.status(400).json({
          success: false,
          message: "Invalid action",
          available_actions: [
            "batches",
            "overview",
            "content",
            "media",
            "test_instructions",
            "test_data",
            "test_submit",
            "test_result",
            "test_solution",
            "live"
          ]
        });
      }
    }

    const headers = {
      Accept: "*/*",
      "User-Agent": "Mozilla/5.0"
    };

    if (method === "POST") {
      headers["Content-Type"] = "application/json";
    }

    const response = await fetch(url, {
      method,
      headers,
      body,
      redirect: "follow"
    });

    res.status(response.status);

    const contentType = response.headers.get("content-type");

    if (contentType) {
      res.setHeader("Content-Type", contentType);
    }

    res.setHeader("Cache-Control", "no-store");

    const data = Buffer.from(await response.arrayBuffer());

    return res.send(data);

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Proxy request failed",
      error: error.message
    });
  }
};
        
