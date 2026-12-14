"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui";
import { useLang } from "@/lib/i18n";

/**
 * Any picture in, a square out. It is cropped to the middle straight away;
 * drag it or zoom if the middle isn't the good part.
 */
const OUT = 640;
type Pic = { url: string; w: number; h: number; img: HTMLImageElement; moving: boolean };
type Crop = { x: number; y: number; z: number };
const MID: Crop = { x: 0.5, y: 0.5, z: 1 };
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** drawn size relative to the square: the short side always fills it */
const fit = (p: Pic, z: number) => {
  const s = z / Math.min(p.w, p.h);
  return [p.w * s, p.h * s] as const;
};

export function Picture({ onChange, bad }: { onChange: (url: string | undefined) => void; bad?: string }) {
  const { t } = useLang();
  const file = useRef<HTMLInputElement>(null);
  const [pic, setPic] = useState<Pic | null>(null);
  const [crop, setCrop] = useState<Crop>(MID);
  const [over, setOver] = useState(false);
  const [note, setNote] = useState("");
  const drag = useRef<{ x: number; y: number; from: Crop } | null>(null);
  const out = useRef(onChange);
  useEffect(() => {
    out.current = onChange;
  });

  const take = useCallback(
    (f?: File | null) => {
      if (!f) return;
      setNote("");
      if (!f.type.startsWith("image/") && !/\.(png|jpe?g|webp|gif|avif|heic|bmp|svg)$/i.test(f.name))
        return setNote(t("This file is not an image.", "该文件不是图片。"));
      const url = URL.createObjectURL(f);
      const img = new Image();
      img.onload = () => {
        // an SVG can arrive without a size
        const w = img.naturalWidth || 512;
        const h = img.naturalHeight || 512;
        setCrop(MID);
        setPic({ url, w, h, img, moving: f.type === "image/gif" });
        if (Math.min(w, h) < 200)
          setNote(t("This image is small and may appear blurry.", "图片尺寸较小，可能显示模糊。"));
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        setNote(t("This file cannot be opened. Use a PNG or JPG.", "无法打开此文件，请使用 PNG 或 JPG。"));
      };
      img.src = url;
    },
    [t],
  );

  // paste works anywhere on the page
  useEffect(() => {
    const on = (e: ClipboardEvent) => {
      const f = [...(e.clipboardData?.files ?? [])].find((x) => x.type.startsWith("image/"));
      if (f) {
        e.preventDefault();
        take(f);
      }
    };
    addEventListener("paste", on);
    return () => removeEventListener("paste", on);
  }, [take]);

  // the square that gets used
  useEffect(() => {
    if (!pic) return;
    if (pic.moving) return out.current(pic.url); // a GIF keeps moving, and is shown square
    let dead = false;
    const id = setTimeout(() => {
      const cv = document.createElement("canvas");
      cv.width = cv.height = OUT;
      const g = cv.getContext("2d")!;
      g.imageSmoothingQuality = "high";
      const [w, h] = fit(pic, crop.z);
      g.drawImage(pic.img, -(w - 1) * crop.x * OUT, -(h - 1) * crop.y * OUT, w * OUT, h * OUT);
      cv.toBlob((b) => b && !dead && out.current(URL.createObjectURL(b)), "image/webp", 0.92);
    }, 90);
    return () => {
      dead = true;
      clearTimeout(id);
    };
  }, [pic, crop]);

  const move = (dx: number, dy: number, from: Crop) => {
    if (!pic) return;
    const [w, h] = fit(pic, from.z);
    setCrop({
      ...from,
      x: w > 1.001 ? clamp(from.x - dx / (w - 1)) : 0.5,
      y: h > 1.001 ? clamp(from.y - dy / (h - 1)) : 0.5,
    });
  };
  const size = pic ? fit(pic, crop.z) : [1, 1];
  const clear = () => {
    setPic(null);
    setNote("");
    onChange(undefined);
    if (file.current) file.current.value = "";
  };

  return (
    <div className="pic">
      {pic ? (
        <div
          className="pic-box"
          data-still={pic.moving}
          role="group"
          tabIndex={pic.moving ? -1 : 0}
          aria-label={t(
            "Coin image. Drag or use the arrow keys to reposition.",
            "代币图片，可拖动或使用方向键调整位置。",
          )}
          onPointerDown={(e) => {
            if (pic.moving) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, y: e.clientY, from: crop };
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            const s = e.currentTarget.clientWidth;
            if (d) move((e.clientX - d.x) / s, (e.clientY - d.y) / s, d.from);
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          onKeyDown={(e) => {
            const k = {
              ArrowLeft: [-0.03, 0],
              ArrowRight: [0.03, 0],
              ArrowUp: [0, -0.03],
              ArrowDown: [0, 0.03],
            }[e.key];
            if (k) {
              e.preventDefault();
              move(k[0], k[1], crop);
            }
          }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => (e.preventDefault(), take(e.dataTransfer.files[0]))}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={pic.url}
            alt=""
            draggable={false}
            style={{
              width: `${size[0] * 100}%`,
              height: `${size[1] * 100}%`,
              left: `${-(size[0] - 1) * crop.x * 100}%`,
              top: `${-(size[1] - 1) * crop.y * 100}%`,
            }}
          />
        </div>
      ) : (
        <button
          type="button"
          id="f-image"
          className="drop"
          data-over={over}
          data-bad={!!bad}
          onClick={() => file.current?.click()}
          onDragOver={(e) => (e.preventDefault(), setOver(true))}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => (e.preventDefault(), setOver(false), take(e.dataTransfer.files[0]))}
        >
          <Icon name="image" />
          <b>{t("Upload image", "上传图片")}</b>
          <span>{t("PNG or JPG, any size", "PNG 或 JPG，尺寸不限")}</span>
        </button>
      )}
      <input
        ref={file}
        id="f-file"
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => take(e.target.files?.[0])}
      />
      {pic && (
        <div className="pic-tools">
          {!pic.moving && (
            <input
              type="range"
              aria-label={t("Zoom", "缩放")}
              min={1}
              max={4}
              step={0.01}
              value={crop.z}
              style={{ "--p": (crop.z - 1) / 3 } as React.CSSProperties}
              onChange={(e) => setCrop({ ...crop, z: +e.target.value })}
            />
          )}
          <button type="button" onClick={() => file.current?.click()}>
            {t("Change", "更换")}
          </button>
          <button type="button" className="pic-x" aria-label={t("Remove image", "移除图片")} onClick={clear}>
            <Icon name="trash" />
          </button>
        </div>
      )}
      {(bad || note) && (
        <p className={bad ? "bad" : "pic-note"} role="status">
          {bad || note}
        </p>
      )}
    </div>
  );
}
