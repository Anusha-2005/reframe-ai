import { useEffect, useState } from "react";
import "./App.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

function App() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [target, setTarget] = useState("portrait");
  const [mode, setMode] = useState("preservation");
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [resultUrl, setResultUrl] = useState("");
  const [resultInfo, setResultInfo] = useState(null);
  const [error, setError] = useState("");

  // Original image preview
  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }

    const url = URL.createObjectURL(file);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  // Expanded image URL cleanup
  useEffect(() => {
    if (!resultUrl) return;

    return () => URL.revokeObjectURL(resultUrl);
  }, [resultUrl]);

  function clearResult() {
    setResultUrl("");
    setResultInfo(null);
  }

  function handleFile(event) {
    const selected = event.target.files?.[0];

    if (!selected) return;

    setAnalysis(null);
    setError("");
    clearResult();

    if (
      !["image/jpeg", "image/png", "image/webp"].includes(
        selected.type
      )
    ) {
      setError("Please upload a JPG, PNG or WEBP image.");
      setFile(null);
      return;
    }

    if (selected.size > 10 * 1024 * 1024) {
      setError("Image must be smaller than 10 MB.");
      setFile(null);
      return;
    }

    setFile(selected);
  }

  async function analyzeImage() {
    if (!file) return;

    setLoading(true);
    setError("");
    setAnalysis(null);
    clearResult();

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(
        `${API_URL}/api/images/analyze`,
        {
          method: "POST",
          body: formData
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Image analysis failed."
        );
      }

      setAnalysis(data.image_details);

    } catch (err) {
      setError(
        err.message || "Could not connect to the backend."
      );
    } finally {
      setLoading(false);
    }
  }

  async function convertImage() {
    if (!file) return;

    setLoading(true);
    setError("");
    clearResult();

    const formData = new FormData();

    formData.append("file", file);
    formData.append("target_orientation", target);
    formData.append("asset", "image");

    try {
      const response = await fetch(
        `${API_URL}/api/images/expand`,
        {
          method: "POST",
          body: formData
        }
      );

      if (!response.ok) {
        let message = "Image expansion failed.";

        try {
          const data = await response.json();
          message = data.detail || message;
        } catch {
          // Keep the default error message.
        }

        throw new Error(message);
      }

      const imageBlob = await response.blob();

      if (!imageBlob.type.startsWith("image/")) {
        throw new Error("The server did not return a valid image.");
      }

      const imageUrl = URL.createObjectURL(imageBlob);

      setResultInfo({
        width: response.headers.get("X-Canvas-Width"),
        height: response.headers.get("X-Canvas-Height"),
        orientation:
          response.headers.get("X-Target-Orientation") || target
      });

      setResultUrl(imageUrl);

    } catch (err) {
      setError(
        err.message || "Could not expand the image."
      );
    } finally {
      setLoading(false);
    }
  }

  function changeTarget(value) {
    setTarget(value);
    setAnalysis(null);
    setError("");
    clearResult();
  }

  function changeMode(value) {
    setMode(value);
    setError("");
    clearResult();
  }

  const sameOrientation =
    analysis && analysis.orientation === target;

  return (
    <div className="app">

      {/* NAVIGATION */}

      <nav className="navbar">
        <a className="brand" href="/">
          <span className="brand-icon">R</span>
          reframe<span>AI</span>
        </a>

        <span className="nav-label">
          OPEN SOURCE IMAGE STUDIO
        </span>

        <a
          className="github-link"
          href="https://github.com"
          target="_blank"
          rel="noreferrer"
        >
          GitHub ↗
        </a>
      </nav>

      <main className="main">

        {/* HERO */}

        <section className="hero">
          <span className="eyebrow">
            ✦ INTELLIGENT IMAGE REFRAMING
          </span>

          <h1>
            Every frame.
            <br />
            <span>A new perspective.</span>
          </h1>

          <p>
            Transform image orientations with AI while
            keeping the original photograph at the heart
            of every frame.
          </p>
        </section>

        <section className="workspace">

          {/* 01 UPLOAD */}

          <div className="section-heading">
            <div>
              <span className="step">01 / UPLOAD</span>
              <h2>Your photograph</h2>
            </div>

            <span className="format-label">
              JPG · PNG · WEBP
            </span>
          </div>

          <label className="upload-area">
            {preview ? (
              <div className="preview-container">
                <img
                  src={preview}
                  alt="Original upload"
                />
                <span className="change-image">
                  Change image
                </span>
              </div>
            ) : (
              <div className="upload-content">
                <div className="upload-icon">↑</div>
                <h3>Drop your photograph here</h3>
                <p>or click to browse your files</p>
                <span>Maximum file size: 10 MB</span>
              </div>
            )}

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFile}
              hidden
            />
          </label>

          {error && (
            <p className="error">{error}</p>
          )}

          {/* 02 ORIENTATION */}

          <div className="section-heading settings-heading">
            <div>
              <span className="step">02 / CONFIGURE</span>
              <h2>Choose your new frame</h2>
            </div>
          </div>

          <div className="option-grid">
            <button
              type="button"
              className={`option ${
                target === "portrait" ? "selected" : ""
              }`}
              onClick={() => changeTarget("portrait")}
            >
              <span className="orientation-icon portrait-icon" />
              <strong>Portrait</strong>
              <small>9:16 · Vertical</small>
            </button>

            <button
              type="button"
              className={`option ${
                target === "landscape" ? "selected" : ""
              }`}
              onClick={() => changeTarget("landscape")}
            >
              <span className="orientation-icon landscape-icon" />
              <strong>Landscape</strong>
              <small>16:9 · Horizontal</small>
            </button>
          </div>

          {/* 03 ORIGINALITY CONTROL */}

          <div className="section-heading mode-heading">
            <div>
              <span className="step">
                03 / ORIGINALITY CONTROL
              </span>
              <h2>How should AI treat your original?</h2>
            </div>
          </div>

          <div className="mode-list">

            <button
              type="button"
              className={`mode-card ${
                mode === "preservation" ? "selected" : ""
              }`}
              onClick={() => changeMode("preservation")}
            >
              <span className="mode-number">01</span>

              <span className="mode-info">
                <strong>Preserve Original</strong>
                <small>
                  Keep the original photograph unchanged.
                  AI generates only the missing regions.
                </small>
              </span>

              <span className="mode-check">
                {mode === "preservation" ? "✓" : "+"}
              </span>
            </button>

            <button
              type="button"
              className={`mode-card ${
                mode === "refine" ? "selected" : ""
              }`}
              onClick={() => changeMode("refine")}
            >
              <span className="mode-number">02</span>

              <span className="mode-info">
                <strong>Allow AI to Refine</strong>
                <small>
                  Let AI modify the original photograph
                  to create a more natural composition.
                </small>
              </span>

              <span className="mode-check">
                {mode === "refine" ? "✓" : "+"}
              </span>
            </button>

          </div>

          {/* 04 ANALYZE */}

          <button
            type="button"
            className="analyze-button"
            disabled={!file || loading}
            onClick={analyzeImage}
          >
            {loading
              ? "Analyzing photograph..."
              : "Analyze photograph →"}
          </button>

          {analysis && (
            <div className="analysis-result">
              <span className="step">
                IMAGE ANALYSIS COMPLETE
              </span>

              <h3>Original photograph detected</h3>

              <p>
                {analysis.width} × {analysis.height} px
                · {analysis.format}
              </p>

              <p>
                Current orientation:{" "}
                <strong>{analysis.orientation}</strong>
              </p>

              <p>
                Target orientation:{" "}
                <strong>{target}</strong>
              </p>

              <p>
                Originality setting:{" "}
                <strong>
                  {mode === "preservation"
                    ? "Preserve Original"
                    : "Allow AI to Refine"}
                </strong>
              </p>

              {sameOrientation ? (
                <p className="notice">
                  Your image is already in the selected orientation.
                </p>
              ) : (
                <p className="notice">
                  Orientation change detected.
                  Ready for expansion.
                </p>
              )}
            </div>
          )}

          {/* 05 EXPAND */}

          <button
            type="button"
            className="analyze-button"
            disabled={!file || loading}
            onClick={convertImage}
          >
            {loading
              ? "Expanding photograph..."
              : "Create expanded image →"}
          </button>

          {/* 06 RESULT */}

          {resultUrl && (
            <div className="analysis-result result-section">

              <span className="step">
                EXPANSION COMPLETE
              </span>

              <h3>Your expanded photograph</h3>

              <div className="result-preview">
                <img
                  src={resultUrl}
                  alt="Expanded photograph"
                />
              </div>

              {resultInfo?.width && resultInfo?.height && (
                <p>
                  Dimensions: {resultInfo.width} ×{" "}
                  {resultInfo.height} px
                </p>
              )}

              <p>
                Orientation:{" "}
                <strong>{resultInfo?.orientation}</strong>
              </p>

              <a
                href={resultUrl}
                download="reframe-ai-expanded.png"
                className="download-button"
              >
                Download expanded image ↓
              </a>

              <p className="notice">
                Current result uses the canvas expansion engine.
                AI-generated scenery is not yet integrated.
              </p>

            </div>
          )}

        </section>

        {/* FOOTER */}

        <footer>
          <span>REFRAME AI · OPEN SOURCE PROJECT</span>
          <span>Built for a better perspective.</span>
        </footer>

      </main>
    </div>
  );
}

export default App;
