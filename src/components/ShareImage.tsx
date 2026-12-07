"use client";

import { useEffect, useState } from "react";
import { canvasToBlob, drawShareCard, type ShareCardOpts } from "@/lib/shareImage";
import { Modal } from "./Modal";

export function ShareImageModal({ open, onClose, opts, text }: { open: boolean; onClose: () => void; opts: ShareCardOpts; text: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void (async () => {
      const c = await drawShareCard(opts);
      const b = await canvasToBlob(c);
      if (cancelled) return;
      setBlob(b);
      setUrl(c.toDataURL("image/png"));
    })();
    return () => {
      cancelled = true;
    };
  }, [open, opts]);

  const file = blob ? new File([blob], "bullseye.png", { type: "image/png" }) : null;
  const canShareFile = typeof navigator !== "undefined" && !!file && !!navigator.canShare?.({ files: [file] });

  const share = async () => {
    if (!file) return;
    try {
      await navigator.share({ files: [file], text });
      setStatus("");
    } catch {
      setStatus("Sharing was cancelled or isn't available here.");
    }
  };
  const copy = async () => {
    if (!blob) return;
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      setStatus("Image copied. Paste it into your group chat.");
    } catch {
      setStatus("Copying images isn't allowed here. Long-press or right-click the image to save it.");
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Share image">
      <div className="space-y-3">
        <div className="overflow-hidden rounded-2xl bg-bg" style={{ aspectRatio: "1080 / 1350" }}>
          {url ? (
            // eslint-disable-next-line @next/next/no-img-element -- generated data URL
            <img src={url} alt="Your Bullseye results card" className="h-full w-full" />
          ) : (
            <div className="grid h-full place-items-center text-sm text-muted">Drawing your board…</div>
          )}
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {canShareFile && (
            <button className="btn btn-primary w-full" onClick={share}>
              Share
            </button>
          )}
          <button className={`btn ${canShareFile ? "btn-secondary" : "btn-primary"} w-full`} onClick={copy} disabled={!blob}>
            Copy image
          </button>
          {url && (
            <a className="btn btn-secondary w-full" href={url} download="bullseye.png">
              Download
            </a>
          )}
        </div>
        <p className="min-h-5 text-sm text-muted" aria-live="polite">
          {status || "Tip: long-press or right-click the image to save it."}
        </p>
      </div>
    </Modal>
  );
}
