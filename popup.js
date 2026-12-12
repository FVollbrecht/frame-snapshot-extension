const $ = (id) => document.getElementById(id);

// Übersetzter Text aus _locales/<Sprache>/messages.json. Ersetzungen werden zu Strings.
function t(key, subs = []) {
  return chrome.i18n.getMessage(key, [].concat(subs).map(String)) || key;
}

// Statische Texte im Popup: data-i18n setzt den Text, data-i18n-<attr> das Attribut.
function localizePage() {
  document.documentElement.lang = chrome.i18n.getUILanguage();
  for (const el of document.querySelectorAll("[data-i18n]")) el.textContent = t(el.dataset.i18n);
  for (const attr of ["title", "placeholder", "aria-label"]) {
    const dataKey = "i18n" + attr.replace(/(^|-)(\w)/g, (_m, _d, c) => c.toUpperCase());
    for (const el of document.querySelectorAll(`[data-i18n-${attr}]`)) el.setAttribute(attr, t(el.dataset[dataKey]));
  }
}
localizePage();

const state = {
  tabId: null,
  frameId: null,
  video: null,
  prefixMode: "title",
  format: "png",
  maxQuality: true,
  busy: false
};

// Exportformate. JPG und WebP werden verlustbehaftet mit hoher Qualität kodiert.
const FORMATS = {
  png: { label: "PNG", mime: "image/png", ext: "png", quality: undefined },
  jpg: { label: "JPG", mime: "image/jpeg", ext: "jpg", quality: 0.95 },
  webp: { label: "WebP", mime: "image/webp", ext: "webp", quality: 0.95 }
};

function currentFormat() {
  return FORMATS[state.format] || FORMATS.png;
}

function setStatus(message, kind = "") {
  const el = $("status");
  el.textContent = message;
  el.className = `status ${kind}`.trim();
}

function safeFilenamePart(value) {
  return String(value || "video")
    .normalize("NFKC")
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "_")
    .replace(/\s+/g, "_")
    .replace(/[. ]+$/g, "")
    .replace(/_+/g, "_")
    .slice(0, 100) || "video";
}

function currentPrefix() {
  if (state.prefixMode === "custom") {
    return safeFilenamePart($("customPrefix").value.trim() || "Snapshot");
  }
  return safeFilenamePart(state.video?.title || "Video");
}

function selectedFrame() {
  const value = Number.parseInt($("frameInput").value, 10);
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

function updateFilenamePreview() {
  const frame = String(selectedFrame()).padStart(6, "0");
  $("filenamePreview").textContent = `${currentPrefix()}_frame_${frame}.${currentFormat().ext}`;
}

function setBusy(value) {
  state.busy = value;
  for (const id of ["refreshBtn", "titleModeBtn", "customModeBtn", "fpsInput", "frameInput", "prevFrameBtn", "seekBtn", "nextFrameBtn", "captureBtn", "copyBtn", "measureFpsBtn", "customPrefix", "maxQualityInput", ...Object.keys(FORMATS).map(key => `format-${key}`)]) {
    const el = $(id);
    if (el) el.disabled = value || ((id === "captureBtn" || id === "copyBtn") && !state.video);
  }
}

async function getActiveTab() {
  const tabs = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!tabs.length || !tabs[0].id) throw new Error(t("errNoTab"));
  if (!/^https?:/i.test(tabs[0].url || "")) throw new Error(t("errUnsupportedPage"));
  return tabs[0];
}

// Diese Funktion wird vollständig in den aktiven Tab (ggf. in jeden Frame) injiziert.
// Sie muss deshalb ohne äußere Variablen auskommen.
// Ergebnis ist immer { ok: true, result } oder { ok: false, error, code, subs }, damit Fehlermeldungen
// unabhängig vom Browser zuverlässig im Popup ankommen. chrome.i18n gibt es im Tab nicht: Eigene Fehler
// tragen deshalb als code den Schlüssel aus messages.json, das Popup übersetzt sie (workerError).
async function videoWorker(command, options) {
  const fail = (code, ...subs) => Object.assign(new Error(code), { code, subs });

  // Nicht zugängliche (fremde) Frames dieses Dokuments, für eine verständliche Fehlermeldung.
  const embeddedOrigins = () => {
    const origins = new Set();
    for (const frame of document.querySelectorAll("iframe[src]")) {
      try {
        const origin = new URL(frame.src, location.href).origin;
        if (origin !== location.origin && /^https?:/.test(origin)) origins.add(origin);
      } catch (_) {}
    }
    return [...origins];
  };

  try {
    return { ok: true, result: await run() };
  } catch (error) {
    return {
      ok: false,
      error: String(error?.message || error),
      code: error?.code || "ERROR",
      subs: error?.subs || [],
      origin: location.origin,
      embeddedOrigins: embeddedOrigins()
    };
  }

  async function run() {
    const collectVideos = (root, output = []) => {
      try {
        for (const video of root.querySelectorAll?.("video") || []) output.push(video);
        for (const element of root.querySelectorAll?.("*") || []) {
          if (element.shadowRoot) collectVideos(element.shadowRoot, output);
        }
      } catch (_) {}
      return output;
    };

    const videos = [...new Set(collectVideos(document))]
      .filter(v => v instanceof HTMLVideoElement && v.videoWidth > 0 && v.videoHeight > 0 && v.readyState >= 2);

    if (!videos.length) {
      throw fail("errNoVideo");
    }

    const scored = videos.map(video => {
      const rect = video.getBoundingClientRect();
      const visibleArea = Math.max(0, rect.width) * Math.max(0, rect.height);
      const intrinsicArea = video.videoWidth * video.videoHeight;
      const score = (visibleArea > 0 ? visibleArea * 1000 : 0) + intrinsicArea + (video.paused ? 0 : 1000000000);
      return { video, score };
    }).sort((a, b) => b.score - a.score);

    const video = scored[0].video;
    const score = scored[0].score;
    const fps = Number(options?.fps);
    const validFps = Number.isFinite(fps) && fps > 0 && fps <= 240;

    const titleFromPage = () => {
      const og = document.querySelector('meta[property="og:title"]')?.content?.trim();
      const videoTitle = video.getAttribute("title")?.trim();
      let title = og || videoTitle || document.title || "Video";
      title = title.replace(/\s*[-|–]\s*YouTube\s*$/i, "").trim();
      return title || "Video";
    };

    const getFrameMetadata = async (timeoutMs = 700) => {
      if (typeof video.requestVideoFrameCallback !== "function") return null;
      return await new Promise(resolve => {
        let settled = false;
        let callbackId = null;
        const finish = value => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          if (callbackId !== null && typeof video.cancelVideoFrameCallback === "function") {
            try { video.cancelVideoFrameCallback(callbackId); } catch (_) {}
          }
          resolve(value);
        };
        const timer = setTimeout(() => finish(null), timeoutMs);
        try {
          callbackId = video.requestVideoFrameCallback((_now, metadata) => finish({
            mediaTime: metadata.mediaTime,
            presentedFrames: metadata.presentedFrames,
            width: metadata.width,
            height: metadata.height
          }));
        } catch (_) { finish(null); }
      });
    };

    const waitForSeek = async (targetTime) => {
      if (Math.abs(video.currentTime - targetTime) < 0.0005 && video.readyState >= 2) return;
      await new Promise((resolve, reject) => {
        let done = false;
        const cleanup = () => {
          clearTimeout(timer);
          video.removeEventListener("seeked", onSeeked);
          video.removeEventListener("error", onError);
        };
        const finish = (error) => {
          if (done) return;
          done = true;
          cleanup();
          error ? reject(error) : resolve();
        };
        const onSeeked = () => finish();
        const onError = () => finish(fail("errSeekFailed"));
        const timer = setTimeout(() => finish(fail("errSeekTimeout")), 8000);
        video.addEventListener("seeked", onSeeked, { once: true });
        video.addEventListener("error", onError, { once: true });
        try { video.currentTime = targetTime; }
        catch (error) { finish(error); }
      });
    };

    const readActualFrame = async () => {
      const metadata = await getFrameMetadata();
      const mediaTime = Number.isFinite(metadata?.mediaTime) ? metadata.mediaTime : video.currentTime;
      return {
        mediaTime,
        actualFrame: validFps ? Math.max(0, Math.round(mediaTime * fps)) : null,
        presentedFrames: metadata?.presentedFrames ?? null
      };
    };

    const base = {
      title: titleFromPage(),
      width: video.videoWidth,
      height: video.videoHeight,
      duration: Number.isFinite(video.duration) ? video.duration : null,
      currentTime: video.currentTime,
      paused: video.paused,
      fps: validFps ? fps : null
    };

    if (command === "info") {
      const frame = await readActualFrame();
      return { ...base, ...frame, videoCount: videos.length, score, origin: location.origin };
    }

    // Bildrate messen: Video kurz abspielen und die Abstände der Medienzeitstempel
    // aufeinanderfolgend präsentierter Frames auswerten. Danach Ausgangszustand wiederherstellen.
    if (command === "measureFps") {
      if (typeof video.requestVideoFrameCallback !== "function") {
        throw fail("errFpsUnsupported");
      }
      const wasPaused = video.paused;
      const wasMuted = video.muted;
      const startTime = video.currentTime;
      const deltas = [];
      let callbackId = null;
      try {
        if (wasPaused) {
          try { await video.play(); }
          catch (_) {
            // Autoplay-Richtlinie: stumm erneut versuchen, Ton wird danach wiederhergestellt.
            video.muted = true;
            try { await video.play(); }
            catch (_) { throw fail("errPlayFailed"); }
          }
        }
        await new Promise(resolve => {
          let last = null;
          const timer = setTimeout(resolve, 3000);
          const onFrame = (_now, metadata) => {
            if (last && metadata.presentedFrames - last.presentedFrames === 1 && metadata.mediaTime > last.mediaTime) {
              deltas.push(metadata.mediaTime - last.mediaTime);
            }
            last = metadata;
            if (deltas.length >= 40) { clearTimeout(timer); resolve(); return; }
            callbackId = video.requestVideoFrameCallback(onFrame);
          };
          callbackId = video.requestVideoFrameCallback(onFrame);
        });
      } finally {
        if (callbackId !== null && typeof video.cancelVideoFrameCallback === "function") {
          try { video.cancelVideoFrameCallback(callbackId); } catch (_) {}
        }
        if (wasPaused) {
          video.pause();
          try { await waitForSeek(startTime); } catch (_) {}
        }
        video.muted = wasMuted;
      }

      if (deltas.length < 8) {
        throw fail("errTooFewFrames");
      }
      const sorted = [...deltas].sort((a, b) => a - b);
      const median = sorted[Math.floor(sorted.length / 2)];
      // Ausreißer (z. B. ausgelassene Frames) verwerfen, dann über die Summe mitteln: genauer als der Median allein.
      const clean = deltas.filter(d => Math.abs(d - median) / median < 0.2);
      const raw = clean.length / clean.reduce((sum, d) => sum + d, 0);
      const common = [23.976, 24, 25, 29.97, 30, 48, 50, 59.94, 60, 100, 119.88, 120];
      const nearest = common.reduce((best, rate) => Math.abs(rate - raw) < Math.abs(best - raw) ? rate : best, common[0]);
      const fpsMeasured = Math.abs(nearest - raw) / raw < 0.003 ? nearest : Math.round(raw * 1000) / 1000;
      const variable = clean.length < deltas.length * 0.8;
      return { fps: fpsMeasured, raw, samples: clean.length, variable };
    }

    if (command === "seek" || command === "capture") {
      if (!validFps) throw fail("errInvalidFps");
      const requestedFrame = Number(options.frame);
      if (!Number.isSafeInteger(requestedFrame) || requestedFrame < 0) throw fail("errInvalidFrame");

      // Ein Viertel-Frame nach dem Beginn zielt bei CFR-Material in das Zeitintervall des gewünschten Frames.
      // Bei VFR-Material bleibt eine FPS-basierte Frame-Nummer nur eine Näherung.
      const targetTime = requestedFrame === 0 ? 0 : (requestedFrame + 0.25) / fps;
      if (Number.isFinite(video.duration) && targetTime >= video.duration) {
        throw fail("errOutOfRange", video.duration.toFixed(3));
      }

      video.pause();
      const expectedCurrentFrame = Math.round(video.currentTime * fps);
      if (expectedCurrentFrame !== requestedFrame || Math.abs(video.currentTime - targetTime) > 0.0005) {
        await waitForSeek(targetTime);
        // Nach dem seeked-Ereignis den tatsächlich an den Compositor übergebenen Frame abfragen.
        await getFrameMetadata(900);
      }

      const actual = await readActualFrame();
      if (command === "seek") {
        return { ...base, ...actual, requestedFrame, targetTime, currentTime: video.currentTime };
      }

      // Native dekodierte Pixelgröße verwenden; kein Downscaling auf die Browser-Viewportgröße.
      const width = video.videoWidth;
      const height = video.videoHeight;
      if (!width || !height) throw fail("errNoResolution");

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d", { alpha: false, willReadFrequently: false });
      if (!context) throw fail("errNoCanvas");
      context.drawImage(video, 0, 0, width, height);

      let dataUrl;
      try {
        dataUrl = canvas.toDataURL(options.mime || "image/png", options.quality);
      } catch (error) {
        throw fail("errCanvasBlocked");
      }

      // Unterstützt der Browser ein Format nicht, liefert toDataURL stillschweigend PNG.
      const mime = options.mime || "image/png";
      if (!dataUrl || !dataUrl.startsWith(`data:${mime};base64,`)) {
        throw fail("errMimeUnsupported", mime);
      }

      return {
        ...base,
        ...actual,
        requestedFrame,
        targetTime,
        currentTime: video.currentTime,
        width,
        height,
        dataUrl
      };
    }

    throw fail("errUnknownCommand");
  }
}

// Stellt den YouTube-Player auf die höchste verfügbare Qualität und wartet, bis der Frame neu dekodiert ist.
// Läuft im Seitenkontext (world: "MAIN"), weil nur dort die Player-Funktionen von YouTube erreichbar sind.
// Wie videoWorker: keine äußeren Variablen, Ergebnis immer { ok, result | error }.
async function youtubeMaxQuality() {
  try {
    const player = document.getElementById("movie_player") || document.querySelector(".html5-video-player");
    if (!player || typeof player.getAvailableQualityLevels !== "function" || typeof player.setPlaybackQualityRange !== "function") {
      return { ok: true, result: { available: false } };
    }
    const levels = (player.getAvailableQualityLevels() || []).filter(level => level && level !== "auto");
    const video = player.querySelector("video");
    if (!levels.length || !video) return { ok: true, result: { available: false } };

    const best = levels[0];
    const previous = player.getPlaybackQuality?.() || null;
    const before = { width: video.videoWidth, height: video.videoHeight };
    if (previous === best) return { ok: true, result: { available: true, changed: false, quality: best, ...before } };

    player.setPlaybackQualityRange(best, best);
    const deadline = Date.now() + 15000;
    let ready = false;
    while (Date.now() < deadline) {
      await new Promise(resolve => setTimeout(resolve, 100));
      const switched = player.getPlaybackQuality?.() === best
        && video.videoWidth * video.videoHeight > before.width * before.height;
      if (switched && video.readyState >= 2 && !video.seeking) { ready = true; break; }
    }
    return {
      ok: true,
      result: { available: true, changed: ready, timedOut: !ready, quality: best, previous, width: video.videoWidth, height: video.videoHeight }
    };
  } catch (error) {
    return { ok: false, error: String(error?.message || error) };
  }
}

const YT_QUALITY_LABELS = { highres: "4320p", hd2880: "2880p", hd2160: "2160p", hd1440: "1440p", hd1080: "1080p", hd720: "720p", large: "480p", medium: "360p", small: "240p", tiny: "144p" };

// Fehler hier dürfen den Snapshot nie verhindern: im Zweifel wird mit der aktuellen Qualität gespeichert.
async function maximizeYoutubeQuality() {
  if (!state.maxQuality) return null;
  try {
    const tabId = await ensureTabId();
    const results = await chrome.scripting.executeScript({
      target: { tabId, frameIds: [state.frameId ?? 0] },
      world: "MAIN",
      func: youtubeMaxQuality
    });
    const payload = results?.[0]?.result;
    return payload?.ok && payload.result.available ? payload.result : null;
  } catch (_) {
    return null;
  }
}

async function ensureTabId() {
  if (state.tabId === null) {
    const tab = await getActiveTab();
    state.tabId = tab.id;
  }
  return state.tabId;
}

// Fehlertext zu einer Worker-Antwort: eigene Fehler über ihren Schlüssel, fremde (z. B. DOMException) im Original.
function workerError(payload) {
  if (typeof payload.code === "string" && payload.code.startsWith("err")) return t(payload.code, payload.subs);
  return payload.error || t("errUnknownWorker");
}

function unwrapWorkerResult(entry) {
  const payload = entry?.result;
  if (!payload) throw new Error(t("errNoResponse"));
  if (!payload.ok) throw new Error(workerError(payload));
  return payload.result;
}

// Führt einen Befehl im Frame aus, in dem zuletzt das Video erkannt wurde.
async function runWorker(command, options = {}) {
  const tabId = await ensureTabId();
  const results = await chrome.scripting.executeScript({
    target: { tabId, frameIds: [state.frameId ?? 0] },
    func: videoWorker,
    args: [command, options]
  });
  return unwrapWorkerResult(results?.[0]);
}

// Sucht in allen zugänglichen Frames des Tabs und wählt das am besten passende Video.
// Frames ohne Zugriffsrecht (z. B. fremde Player-Embeds) überspringt der Browser.
async function detectVideo(options) {
  const tabId = await ensureTabId();
  const results = await chrome.scripting.executeScript({
    target: { tabId, allFrames: true },
    func: videoWorker,
    args: ["info", options]
  }) || [];

  const found = [];
  const failures = [];
  for (const entry of results) {
    const payload = entry?.result;
    if (payload?.ok) found.push({ frameId: entry.frameId, info: payload.result });
    else if (payload) failures.push(payload);
  }

  if (found.length) {
    found.sort((a, b) => b.info.score - a.info.score);
    const best = found[0];
    state.frameId = best.frameId;
    const videoCount = found.reduce((sum, item) => sum + (item.info.videoCount || 0), 0);
    return { ...best.info, videoCount, inSubframe: best.frameId !== 0 };
  }

  state.frameId = null;
  const realError = failures.find(f => f.code !== "errNoVideo");
  if (realError) throw new Error(workerError(realError));

  const reached = new Set(failures.map(f => f.origin));
  const unreachable = [...new Set(failures.flatMap(f => f.embeddedOrigins || []))]
    .filter(origin => !reached.has(origin));
  if (unreachable.length) {
    const hosts = unreachable.map(origin => new URL(origin).host).join(", ");
    throw new Error(t("errNoAccessibleVideo", hosts));
  }
  throw new Error(failures[0] ? workerError(failures[0]) : t("errNoVideo"));
}

function displayVideoInfo(info) {
  state.video = info;
  $("videoTitle").textContent = info.title || t("unnamedVideo");
  const durationText = info.duration == null ? t("durationUnknown") : t("durationRuntime", formatTime(info.duration));
  const meta = t("videoMeta", [info.width, info.height, durationText, info.videoCount || 1]);
  $("videoMeta").textContent = info.inSubframe ? `${meta} · ${t("inSubframe")}` : meta;
  if (Number.isFinite(info.actualFrame)) $("frameInput").value = String(info.actualFrame);
  updateFilenamePreview();
  $("captureBtn").disabled = false;
  $("copyBtn").disabled = false;
}

function formatTime(seconds) {
  const totalMs = Math.max(0, Math.round(seconds * 1000));
  const hours = Math.floor(totalMs / 3600000);
  const minutes = Math.floor((totalMs % 3600000) / 60000);
  const secs = Math.floor((totalMs % 60000) / 1000);
  const ms = totalMs % 1000;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${String(ms).padStart(3, "0")}`;
}

async function refreshVideo() {
  setBusy(true);
  setStatus(t("statusSearching"));
  try {
    const info = await detectVideo({ fps: Number($("fpsInput").value) || 30 });
    displayVideoInfo(info);
    setStatus(Number.isFinite(info.actualFrame)
      ? t("statusDetectedFrame", [info.width, info.height, info.actualFrame])
      : t("statusDetected", [info.width, info.height]), "success");
    updateFilenamePreview();
  } catch (error) {
    state.video = null;
    $("videoTitle").textContent = t("noVideoDetected");
    $("videoMeta").textContent = t("openVideoPage");
    $("captureBtn").disabled = true;
    $("copyBtn").disabled = true;
    setStatus(error.message || String(error), "error");
  } finally {
    setBusy(false);
  }
}

async function seekToFrame(frame) {
  const fps = Number($("fpsInput").value);
  if (!Number.isFinite(fps) || fps <= 0 || fps > 240) {
    setStatus(t("fpsRange"), "error");
    return null;
  }
  setBusy(true);
  setStatus(t("seekingTo", frame));
  try {
    const result = await runWorker("seek", { frame, fps });
    displayVideoInfo({ ...state.video, ...result, fps });
    $("frameInput").value = String(Number.isFinite(result.actualFrame) ? result.actualFrame : frame);
    const mismatch = Number.isFinite(result.actualFrame) && result.actualFrame !== frame
      ? t("seekMismatch", [result.actualFrame, frame])
      : t("seekDone", [frame, formatTime(result.mediaTime)]);
    $("seekInfo").textContent = mismatch;
    setStatus(mismatch, Number.isFinite(result.actualFrame) && result.actualFrame !== frame ? "error" : "success");
    updateFilenamePreview();
    return result;
  } catch (error) {
    setStatus(error.message || String(error), "error");
    return null;
  } finally {
    setBusy(false);
  }
}

async function saveSnapshot() {
  const fps = Number($("fpsInput").value);
  const frame = selectedFrame();
  if (!Number.isFinite(fps) || fps <= 0 || fps > 240) {
    setStatus(t("fpsRange"), "error");
    return;
  }

  setBusy(true);
  const format = currentFormat();
  try {
    let qualityNote = "";
    if (state.maxQuality) {
      setStatus(t("ytChecking"));
      const yt = await maximizeYoutubeQuality();
      const label = YT_QUALITY_LABELS[yt?.quality] || yt?.quality;
      if (yt?.changed) qualityNote = " " + t("ytChanged", label);
      else if (yt?.timedOut) qualityNote = " " + t("ytTimeoutSaved", label);
    }
    setStatus(t("creating", [format.label, frame]));
    const result = await runWorker("capture", { frame, fps, mime: format.mime, quality: format.quality });
    displayVideoInfo({ ...state.video, width: result.width, height: result.height, actualFrame: result.actualFrame });
    const actualFrame = Number.isFinite(result.actualFrame) ? result.actualFrame : frame;
    const prefix = currentPrefix();
    const framePart = String(actualFrame).padStart(6, "0");
    const filename = `${prefix}_frame_${framePart}.${format.ext}`;

    const response = await fetch(result.dataUrl);
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const downloadId = await chrome.downloads.download({
      url: objectUrl,
      filename,
      saveAs: false,
      conflictAction: "uniquify"
    });
    setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);

    const mismatch = actualFrame !== frame ? " " + t("frameMismatch", [frame, actualFrame]) : "";
    setStatus(`${t("saved", [filename, result.width, result.height])}${mismatch}${qualityNote}`, actualFrame === frame ? "success" : "error");
    $("frameInput").value = String(actualFrame);
    updateFilenamePreview();
  } catch (error) {
    setStatus(error.message || String(error), "error");
  } finally {
    setBusy(false);
  }
}

// Kopiert den Frame als PNG in die Zwischenablage (z. B. zum Einfügen in PureRef mit Strg+V).
// Bilder nimmt die Zwischenablage in Chrome nur als PNG an, das gewählte Exportformat gilt hier nicht.
// clipboard.write wird sofort im Klick/Tastendruck aufgerufen und bekommt das Bild als Promise,
// damit die Nutzeraktivierung nicht abläuft, während Seek und Capture noch laufen.
function copySnapshot() {
  const fps = Number($("fpsInput").value);
  const frame = selectedFrame();
  if (!Number.isFinite(fps) || fps <= 0 || fps > 240) {
    setStatus(t("fpsRange"), "error");
    return;
  }

  setBusy(true);
  let captured = null;
  let captureError = null;
  let qualityNote = "";
  const blobPromise = (async () => {
    if (state.maxQuality) {
      setStatus(t("ytChecking"));
      const yt = await maximizeYoutubeQuality();
      const label = YT_QUALITY_LABELS[yt?.quality] || yt?.quality;
      if (yt?.changed) qualityNote = " " + t("ytChanged", label);
      else if (yt?.timedOut) qualityNote = " " + t("ytTimeoutCopied", label);
    }
    setStatus(t("copying", frame));
    captured = await runWorker("capture", { frame, fps, mime: "image/png" });
    const response = await fetch(captured.dataUrl);
    return response.blob();
  })().catch(error => { captureError = error; throw error; });
  blobPromise.catch(() => {});

  let write;
  try {
    write = navigator.clipboard.write([new ClipboardItem({ "image/png": blobPromise })]);
  } catch (error) {
    write = Promise.reject(error);
  }

  return write.then(() => {
    displayVideoInfo({ ...state.video, width: captured.width, height: captured.height, actualFrame: captured.actualFrame });
    const actualFrame = Number.isFinite(captured.actualFrame) ? captured.actualFrame : frame;
    const mismatch = actualFrame !== frame ? " " + t("frameMismatch", [frame, actualFrame]) : "";
    setStatus(`${t("copied", [actualFrame, captured.width, captured.height])}${mismatch}${qualityNote}`, actualFrame === frame ? "success" : "error");
    $("frameInput").value = String(actualFrame);
    updateFilenamePreview();
  }).catch(error => {
    const reason = captureError || error;
    const message = captureError ? (reason.message || String(reason)) : t("copyFailed", reason.message || reason);
    setStatus(message, "error");
  }).finally(() => setBusy(false));
}

async function measureFps() {
  if (!state.video) return;
  setBusy(true);
  setStatus(t("measuring"));
  try {
    const result = await runWorker("measureFps");
    $("fpsInput").value = String(result.fps);
    saveSettings();
    const info = await detectVideo({ fps: result.fps });
    displayVideoInfo(info);
    const hint = result.variable ? " " + t("fpsVariable") : "";
    setStatus(`${t("fpsMeasured", [result.fps, result.raw.toFixed(3), result.samples])}${hint}`, result.variable ? "error" : "success");
  } catch (error) {
    setStatus(error.message || String(error), "error");
  } finally {
    setBusy(false);
  }
}

function stepFrame(delta) {
  const frame = Math.max(0, selectedFrame() + delta);
  $("frameInput").value = String(frame);
  updateFilenamePreview();
  seekToFrame(frame);
}

function setPrefixMode(mode) {
  state.prefixMode = mode;
  $("titleModeBtn").classList.toggle("active", mode === "title");
  $("customModeBtn").classList.toggle("active", mode === "custom");
  $("customPrefixWrap").classList.toggle("hidden", mode !== "custom");
  updateFilenamePreview();
  saveSettings();
}

function setFormat(format, persist = true) {
  state.format = FORMATS[format] ? format : "png";
  for (const key of Object.keys(FORMATS)) {
    $(`format-${key}`).classList.toggle("active", key === state.format);
  }
  updateFilenamePreview();
  if (persist) saveSettings();
}

async function saveSettings() {
  try {
    await chrome.storage.local.set({
      fps: Number($("fpsInput").value) || 30,
      prefixMode: state.prefixMode,
      format: state.format,
      maxQuality: state.maxQuality,
      customPrefix: $("customPrefix").value
    });
  } catch (_) {}
}

async function loadSettings() {
  try {
    const settings = await chrome.storage.local.get(["fps", "prefixMode", "format", "customPrefix", "maxQuality"]);
    $("fpsInput").value = String(settings.fps || 30);
    $("customPrefix").value = settings.customPrefix || "";
    setFormat(settings.format, false);
    state.maxQuality = settings.maxQuality !== false;
    $("maxQualityInput").checked = state.maxQuality;
    setPrefixMode(settings.prefixMode === "custom" ? "custom" : "title");
  } catch (_) {}
}

$("titleModeBtn").addEventListener("click", () => setPrefixMode("title"));
for (const key of Object.keys(FORMATS)) {
  $(`format-${key}`).addEventListener("click", () => setFormat(key));
}
$("customModeBtn").addEventListener("click", () => setPrefixMode("custom"));
$("customPrefix").addEventListener("input", () => { updateFilenamePreview(); saveSettings(); });
$("fpsInput").addEventListener("change", async () => {
  saveSettings();
  if (state.video) {
    try {
      const info = await detectVideo({ fps: Number($("fpsInput").value) });
      displayVideoInfo(info);
    } catch (_) {}
  }
});
$("frameInput").addEventListener("input", updateFilenamePreview);
$("maxQualityInput").addEventListener("change", event => { state.maxQuality = event.target.checked; saveSettings(); });
$("refreshBtn").addEventListener("click", refreshVideo);
// Nach Mausklicks den Fokus vom Button nehmen, damit Enter danach den Snapshot auslöst
// statt den zuletzt geklickten Button erneut. Tastaturbedienung (detail === 0) bleibt unberührt.
const releaseFocus = event => { if (event.detail > 0) event.currentTarget.blur(); };
$("seekBtn").addEventListener("click", event => { releaseFocus(event); seekToFrame(selectedFrame()); });
$("prevFrameBtn").addEventListener("click", event => { releaseFocus(event); stepFrame(-1); });
$("nextFrameBtn").addEventListener("click", event => { releaseFocus(event); stepFrame(1); });
$("measureFpsBtn").addEventListener("click", event => { releaseFocus(event); measureFps(); });
$("captureBtn").addEventListener("click", event => { releaseFocus(event); saveSnapshot(); });
$("copyBtn").addEventListener("click", event => { releaseFocus(event); copySnapshot(); });

// Tastatur: ← / → ein Frame, Enter im Frame-Feld springt an, Enter sonst speichert.
document.addEventListener("keydown", event => {
  if (state.busy || !state.video || event.altKey || event.ctrlKey || event.metaKey) return;
  const target = event.target;
  const inField = target instanceof HTMLInputElement;
  if (event.key === "Enter") {
    if (target === $("frameInput")) { event.preventDefault(); seekToFrame(selectedFrame()); }
    else if (!inField && !(target instanceof HTMLButtonElement)) { event.preventDefault(); saveSnapshot(); }
    return;
  }
  if (inField) return;
  if (event.key === "ArrowLeft") { event.preventDefault(); stepFrame(-1); }
  if (event.key === "ArrowRight") { event.preventDefault(); stepFrame(1); }
  if (event.key === "c" || event.key === "C") { event.preventDefault(); copySnapshot(); }
});

(async function init() {
  await loadSettings();
  try {
    const tab = await getActiveTab();
    state.tabId = tab.id;
  } catch (error) {
    setStatus(error.message || String(error), "error");
    $("videoTitle").textContent = t("unsupportedTab");
    $("videoMeta").textContent = t("openNormalVideoPage");
    return;
  }
  await refreshVideo();
})();
