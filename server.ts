import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import crypto from "crypto";
import net from "net";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const REPO_ISSUES_URL = "https://github.com/askoreebipiatnica-cyber/SyncRate/issues/new";
const APP_VERSION = "2.0.1";

function isPrivateOrLocalHost(hostname: string): boolean {
  const lower = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (!lower || lower === "localhost" || lower.endsWith(".localhost") || lower.endsWith(".local") || lower.endsWith(".internal")) {
    return true;
  }
  const ipVersion = net.isIP(lower);
  if (ipVersion === 4) {
    const parts = lower.split(".").map(Number);
    if (parts[0] === 10 || parts[0] === 127 || parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127) return true;
  }
  if (ipVersion === 6) {
    if (lower === "::1" || lower === "::" || lower.startsWith("fe80:") || lower.startsWith("fc") || lower.startsWith("fd") || lower.startsWith("::ffff:")) {
      return true;
    }
  }
  return false;
}

function validateSafeHttpsWebhook(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return null;
    if (isPrivateOrLocalHost(parsed.hostname)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function buildGitHubIssueUrl(name: string, stars: number | null, text: string): string {
  const titleParts = ["[Feedback v" + APP_VERSION + "]"];
  if (stars !== null) titleParts.push(`(${stars}/5)`);
  if (name) titleParts.push(name);
  const title = encodeURIComponent(titleParts.join(" ").slice(0, 120));
  const bodyLines = [
    stars !== null ? `Rating: ${stars}/5` : null,
    name ? `From: ${name}` : null,
    "",
    text.trim()
  ].filter((line): line is string => line !== null);
  const body = encodeURIComponent(bodyLines.join("\n").slice(0, 1800));
  return `${REPO_ISSUES_URL}?title=${title}&body=${body}`;
}

async function writeFileAtomic(targetPath: string, data: Buffer): Promise<void> {
  const dir = path.dirname(targetPath);
  await fs.promises.mkdir(dir, { recursive: true });
  const tmpPath = `${targetPath}.${process.pid}.${Date.now()}.tmp`;
  await fs.promises.writeFile(tmpPath, data);
  await fs.promises.rename(tmpPath, targetPath);
}

function isValidZipBuffer(buf: Buffer): boolean {
  return (
    buf.length >= 4 &&
    buf[0] === 0x50 &&
    buf[1] === 0x4b &&
    buf[2] === 0x03 &&
    buf[3] === 0x04
  );
}

export async function createApp(options: { withVite?: boolean } = {}) {
  const app = express();
  const useVite = options.withVite ?? (process.env.NODE_ENV !== "production");

  // Trust first reverse-proxy hop so req.ip is accurate for rate limiting
  app.set("trust proxy", 1);

  // Security headers
  app.disable("x-powered-by");
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
  });

  // Isolated In-memory Rate Limiter with TTL cleanup
  function createRateLimiter(maxRequests: number, windowMs: number) {
    const buckets = new Map<string, { count: number; resetTime: number }>();

    const cleanupInterval = setInterval(() => {
      const now = Date.now();
      for (const [ip, data] of buckets.entries()) {
        if (now > data.resetTime) {
          buckets.delete(ip);
        }
      }
    }, 2 * 60 * 1000);
    if (cleanupInterval.unref) {
      cleanupInterval.unref();
    }

    return (req: express.Request, res: express.Response, next: express.NextFunction) => {
      const ip = req.ip || req.socket.remoteAddress || "unknown";
      const now = Date.now();
      const bucket = buckets.get(ip);

      if (!bucket || now > bucket.resetTime) {
        buckets.set(ip, { count: 1, resetTime: now + windowMs });
        return next();
      }

      if (bucket.count >= maxRequests) {
        return res.status(429).json({ error: "Too many requests, please try again later." });
      }

      bucket.count++;
      next();
    };
  }

  const feedbackRateLimiter = createRateLimiter(15, 60 * 1000);
  const publishRateLimiter = createRateLimiter(5, 60 * 1000);

  function safeCompareBearerToken(receivedHeader: string | undefined, expectedSecret: string): boolean {
    if (!receivedHeader || !expectedSecret) return false;
    const expectedHeader = `Bearer ${expectedSecret}`;
    const receivedBuf = Buffer.from(receivedHeader);
    const expectedBuf = Buffer.from(expectedHeader);
    if (receivedBuf.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(receivedBuf, expectedBuf);
  }

  // CI/CD publish endpoint (ZIP only, validated magic bytes, atomic write)
  app.post("/api/publish", publishRateLimiter, express.json({ limit: "15mb" }), async (req, res) => {
    const authHeader = req.headers.authorization;
    const secret = process.env.PUBLISH_SECRET;

    if (!secret) {
      return res.status(503).json({ error: "Publishing disabled: PUBLISH_SECRET is not configured on the server." });
    }

    if (!safeCompareBearerToken(authHeader, secret)) {
      return res.status(401).json({ error: "Unauthorized. Safe publish requires correct token." });
    }

    const zipBase64 = req.body?.zipBase64;
    if (typeof zipBase64 !== "string" || zipBase64.trim().length === 0) {
      return res.status(400).json({ error: "zipBase64 must be a non-empty base64 string." });
    }

    try {
      const buffer = Buffer.from(zipBase64, "base64");
      if (!isValidZipBuffer(buffer)) {
        return res.status(400).json({ error: "Invalid ZIP archive signature." });
      }

      await writeFileAtomic(path.join(process.cwd(), "public", "SyncRate.zip"), buffer);
      await writeFileAtomic(path.join(process.cwd(), "SyncRate.zip"), buffer);

      console.log("🚀 Successfully refreshed SyncRate.zip on disk!");
      res.json({ success: true, message: "SyncRate ZIP published successfully." });
    } catch (fsErr) {
      console.error("Failed to write SyncRate.zip:", fsErr);
      res.status(500).json({ error: "Publish failed." });
    }
  });

  // Safe global JSON parsing middleware (100kb limit)
  app.use(express.json({ limit: "100kb" }));

  function escapeXml(unsafe: string): string {
    return unsafe.replace(/[<>&'"]/g, (c) => {
      switch (c) {
        case "<": return "&lt;";
        case ">": return "&gt;";
        case "&": return "&amp;";
        case "'": return "&apos;";
        case '"': return "&quot;";
        default: return c;
      }
    });
  }

  // Update Manifest (only served when valid EXTENSION_ID and APP_URL are configured)
  app.get("/updates.xml", (_req, res) => {
    const extId = (process.env.EXTENSION_ID || "").trim();
    const rawAppUrl = (process.env.APP_URL || "").trim().replace(/\/$/, "");

    if (!/^[a-p]{32}$/.test(extId) || !rawAppUrl) {
      return res.status(404).json({
        error: "Update manifest is not configured. Releases are distributed via GitHub Releases."
      });
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(rawAppUrl);
      if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
        throw new Error("Invalid protocol");
      }
    } catch {
      return res.status(404).json({ error: "Invalid APP_URL configuration." });
    }

    const safeExtId = escapeXml(extId);
    const safeCodebase = escapeXml(`${parsedUrl.origin}${parsedUrl.pathname.replace(/\/$/, "")}/SyncRate.zip`);

    res.set("Content-Type", "application/xml; charset=utf-8");
    res.send(`<?xml version='1.0' encoding='UTF-8'?>
<gupdate xmlns='http://www.google.com/updateflash/statustext/1.0' protocol='2.0'>
  <app appid='${safeExtId}'>
    <updatecheck codebase='${safeCodebase}' version='${APP_VERSION}' />
  </app>
</gupdate>`);
  });

  // Version info
  app.get("/version.json", (_req, res) => {
    res.json({
      version: APP_VERSION,
      notes: "SyncRate Community Edition v2.0.1: Full localized names & flags for all 164 fiat currencies across all 7 languages, full names for all 33 cryptocurrencies, and refreshed demo preview.",
      date: "2026-12-21"
    });
  });

  // Navigation route: redirect /feedback to /#feedback
  app.get("/feedback", (_req, res) => {
    res.redirect("/#feedback");
  });

  // Direct route for SyncRate.zip download
  app.get("/SyncRate.zip", (_req, res) => {
    const publicPath = path.join(process.cwd(), "public", "SyncRate.zip");
    const rootPath = path.join(process.cwd(), "SyncRate.zip");
    const targetPath = fs.existsSync(publicPath) ? publicPath : (fs.existsSync(rootPath) ? rootPath : null);

    if (targetPath) {
      res.set("Content-Type", "application/zip");
      res.set("Content-Disposition", 'attachment; filename="SyncRate.zip"');
      return res.sendFile(targetPath);
    }
    return res.status(404).send("File not found");
  });

  // API health
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", version: APP_VERSION, env: process.env.NODE_ENV || "development" });
  });

  // Community Feedback handler: strict validation, optional safe webhook, honest GitHub Issue fallback
  app.post("/api/feedback", feedbackRateLimiter, async (req, res) => {
    try {
      const { name, email, text, stars } = req.body || {};

      if (!text || typeof text !== "string" || text.trim().length === 0) {
        return res.status(400).json({ success: false, error: "Feedback text is required and cannot be empty." });
      }
      if (text.length > 2000) {
        return res.status(400).json({ success: false, error: "Feedback text is too long (maximum 2000 characters)." });
      }

      let cleanName = "";
      if (name !== undefined && name !== null) {
        if (typeof name !== "string" || name.length > 100) {
          return res.status(400).json({ success: false, error: "Name must be a string up to 100 characters." });
        }
        cleanName = name.trim();
      }

      let cleanStars: number | null = null;
      if (stars !== undefined && stars !== null) {
        if (typeof stars !== "number" || !Number.isInteger(stars) || stars < 1 || stars > 5) {
          return res.status(400).json({ success: false, error: "Stars must be an integer between 1 and 5." });
        }
        cleanStars = stars;
      }

      let cleanEmail = "";
      if (email !== undefined && email !== null) {
        if (typeof email !== "string" || email.length > 120) {
          return res.status(400).json({ success: false, error: "Please provide a valid email address." });
        }
        cleanEmail = email.trim();
        if (cleanEmail.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
          return res.status(400).json({ success: false, error: "Please provide a valid email address." });
        }
      }

      const issueUrl = buildGitHubIssueUrl(cleanName, cleanStars, text);
      const webhookRaw = (process.env.FEEDBACK_WEBHOOK_URL || "").trim();

      if (webhookRaw) {
        const webhookUrl = validateSafeHttpsWebhook(webhookRaw);
        if (webhookUrl) {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 5000);
          try {
            const hookRes = await fetch(webhookUrl.toString(), {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                app: "SyncRate",
                version: APP_VERSION,
                name: cleanName || undefined,
                email: cleanEmail || undefined,
                stars: cleanStars ?? undefined,
                text: text.trim(),
                timestamp: new Date().toISOString()
              }),
              signal: controller.signal
            });
            clearTimeout(timeoutId);
            if (hookRes.ok) {
              return res.json({
                success: true,
                delivered: true,
                issueUrl,
                message: "Thank you for your feedback!"
              });
            }
          } catch {
            clearTimeout(timeoutId);
          }
        }
      }

      // Honest response: no silent discard or database persistence
      return res.json({
        success: true,
        delivered: false,
        issueUrl,
        message: "Server-side feedback delivery is not configured. Please submit via GitHub Issues."
      });
    } catch (err) {
      console.error("Error handling feedback:", err);
      res.status(500).json({ success: false, error: "Internal server error" });
    }
  });

  // Unknown API routes must return 404 JSON, never HTML SPA fallback
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  // Serve static files from public
  app.use(express.static(path.join(process.cwd(), "public")));

  // Vite middleware for development
  if (useVite) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get(/^(?!\/api(?:\/|$)).*/, (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  return app;
}

const isMainModule = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMainModule) {
  const PORT = Number(process.env.PORT) || 3000;
  console.log("NODE_ENV:", process.env.NODE_ENV);
  createApp().then((app) => {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  }).catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });
}
