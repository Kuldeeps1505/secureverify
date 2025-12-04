import { useState } from "react";
import "./App.css";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3000";

function App() {
  const [file, setFile] = useState(null);
  const [recipient, setRecipient] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [uploadError, setUploadError] = useState("");

  const [verifyId, setVerifyId] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState(null);
  const [verifyError, setVerifyError] = useState("");

  async function handleUpload(e) {
    e.preventDefault();
    setUploadError("");
    setUploadResult(null);

    if (!file) {
      setUploadError("Choose a file first.");
      return;
    }
    if (!recipient) {
      setUploadError("Recipient address is required.");
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("recipient", recipient);

      const res = await fetch(`${API_BASE}/upload`, {
        method: "POST",
        body: fd,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || JSON.stringify(data));
      }
      setUploadResult(data);
    } catch (err) {
      setUploadError(err.message || String(err));
    } finally {
      setUploading(false);
    }
  }

  async function handleVerify(e) {
    e.preventDefault();
    setVerifyError("");
    setVerifyResult(null);

    if (!verifyId) {
      setVerifyError("Enter certificate ID.");
      return;
    }

    setVerifying(true);
    try {
      const id = encodeURIComponent(String(verifyId));
      const res = await fetch(`${API_BASE}/verify/${id}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || JSON.stringify(data));
      }
      setVerifyResult(data);
    } catch (err) {
      setVerifyError(err.message || String(err));
    } finally {
      setVerifying(false);
    }
  }

  return (
    <>
      <header className="navbar" role="banner">
        <div className="navbar-inner">
          <div className="brand">Secure Verify</div>
          </div>
      </header>
      {/* optional anchors for About / Login sections */}
      <section id="about" style={{display:'none'}} />
      <section id="login" style={{display:'none'}} />

      <div className="container">
        <h1>SecureVerify — Upload & Verify</h1>
        <div className="card-grid">
          <section className="card">
            <h2>Upload Certificate</h2>
            <form onSubmit={handleUpload}>
              <label>
                Recipient address
                <input
                  type="text"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  placeholder="0x..."
                />
              </label>

              <label className="file-label">
                File
                <input
                  type="file"
                  onChange={(e) => {
                    setFile(e.target.files?.[0] ?? null);
                  }}
                />
              </label>

              <button type="submit" disabled={uploading}>
                {uploading ? "Uploading..." : "Upload & Issue"}
              </button>
            </form>

            {uploadError && <div className="error">{uploadError}</div>}

            {uploadResult && (
              <div className="result">
                <h3>Upload successful</h3>
                <div><strong>docHash:</strong> {uploadResult.docHash}</div>
                <div><strong>CID:</strong> {uploadResult.cid}</div>
                <div><strong>txHash:</strong> {uploadResult.txHash}</div>
                {uploadResult.receipt && (
                  <details>
                    <summary>Transaction receipt</summary>
                    <pre>{JSON.stringify(uploadResult.receipt, null, 2)}</pre>
                  </details>
                )}
              </div>
            )}
          </section>

          <section className="card">
            <h2>Verify Certificate</h2>
            <form onSubmit={handleVerify}>
              <label>
                Certificate ID
                <input
                  type="text"
                  value={verifyId}
                  onChange={(e) => setVerifyId(e.target.value)}
                  placeholder="numeric id e.g., 1"
                />
              </label>

              <button type="submit" disabled={verifying}>
                {verifying ? "Verifying..." : "Verify"}
              </button>
            </form>

            {verifyError && <div className="error">{verifyError}</div>}

            {verifyResult && (
              <div className="result">
                <h3>Verification result</h3>
                <div><strong>valid:</strong> {String(verifyResult.valid)}</div>
                {verifyResult.valid && (
                  <>
                    <div><strong>issuer:</strong> {verifyResult.issuer}</div>
                    <div><strong>recipient:</strong> {verifyResult.recipient}</div>
                    <div><strong>metadataHash:</strong> {verifyResult.metadataHash}</div>
                    <div><strong>issuedAt:</strong> {String(verifyResult.issuedAt)}</div>
                    <div><strong>isValid:</strong> {String(verifyResult.isValid)}</div>
                  </>
                )}
              </div>
            )}
          </section>
        </div>

        <footer>
           <p>© 2025 SecureVerify — Blockchain Powered Certificate Authentication</p>
        </footer>
      </div>
    </>
  );
}

export default App;
