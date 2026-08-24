#!/usr/bin/env python3
"""Build Ren v18 with two normalized right-facing vertical slash rows."""

from __future__ import annotations

from collections import deque
from pathlib import Path
import shutil

import numpy as np
from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "artwork/mascot/ronin-pixel-single-sword-v18/source"
OUT = ROOT / "artwork/mascot/ronin-pixel-single-sword-v18"
FRAMES = OUT / "frames"
FRAME_SIZE = 256
REFERENCE = ROOT / "artwork/mascot/ronin-pixel-single-sword-v13/frames"


def split_strip(path: Path) -> list[Image.Image]:
    strip = Image.open(path).convert("RGB")
    step = strip.width / 4
    return [
        strip.crop((round(index * step), 0, round((index + 1) * step), strip.height))
        for index in range(4)
    ]


def remove_connected_light_background(image: Image.Image) -> Image.Image:
    """Remove only light neutral pixels connected to a cell edge.

    The generated sources contain a rendered checkerboard rather than alpha.
    Flood filling prevents enclosed whites in Ren's face and haori from being
    treated as background.
    """

    rgb = np.asarray(image.convert("RGB"), dtype=np.uint8)
    minimum = rgb.min(axis=2)
    spread = rgb.max(axis=2) - minimum
    candidate = (minimum >= 214) & (spread <= 24)
    height, width = candidate.shape
    background = np.zeros((height, width), dtype=bool)
    queue: deque[tuple[int, int]] = deque()

    for x in range(width):
        if candidate[0, x]:
            queue.append((0, x))
        if candidate[height - 1, x]:
            queue.append((height - 1, x))
    for y in range(height):
        if candidate[y, 0]:
            queue.append((y, 0))
        if candidate[y, width - 1]:
            queue.append((y, width - 1))

    while queue:
        y, x = queue.popleft()
        if background[y, x] or not candidate[y, x]:
            continue
        background[y, x] = True
        if y:
            queue.append((y - 1, x))
        if y + 1 < height:
            queue.append((y + 1, x))
        if x:
            queue.append((y, x - 1))
        if x + 1 < width:
            queue.append((y, x + 1))

    rgba = np.dstack((rgb, np.where(background, 0, 255).astype(np.uint8)))
    return Image.fromarray(rgba, "RGBA")


def body_bbox(image: Image.Image) -> tuple[int, int, int, int]:
    """Estimate Ren's body bounds while ignoring thin katana and VFX pixels."""

    alpha = np.asarray(image.getchannel("A")) > 0
    rgb = np.asarray(image.convert("RGB"), dtype=np.int16)
    pale_blue = (
        (rgb[:, :, 2] > 150)
        & (rgb[:, :, 2] - rgb[:, :, 0] > 8)
        & (rgb[:, :, 2] >= rgb[:, :, 1])
    )
    solid = alpha & ~pale_blue
    # The sword can be the highest or widest object in a vertical slash. Find
    # the solid character silhouette only inside the central body corridor.
    core_left = round(image.width * 0.14)
    core_right = round(image.width * 0.72)
    row_counts = solid[:, core_left:core_right].sum(axis=1)
    row_threshold = max(8, round(image.width * 0.025))
    body_rows = np.flatnonzero(row_counts >= row_threshold)
    if not body_rows.size:
        raise RuntimeError("Could not find Ren's body rows")
    top, bottom = int(body_rows[0]), int(body_rows[-1] + 1)

    # Find the widest solid run through Ren's lower torso/hakama on each row.
    # Median run centers are immune to a diagonal katana crossing a few rows.
    centers: list[float] = []
    widths: list[int] = []
    start = top + round((bottom - top) * 0.32)
    for row in solid[start:bottom]:
        padded = np.pad(row.astype(np.int8), (1, 1))
        transitions = np.diff(padded)
        starts = np.flatnonzero(transitions == 1)
        ends = np.flatnonzero(transitions == -1)
        if not starts.size:
            continue
        run_widths = ends - starts
        widest = int(np.argmax(run_widths))
        if run_widths[widest] < max(8, round(image.width * 0.035)):
            continue
        left = int(starts[widest])
        right = int(ends[widest])
        centers.append((left + right) / 2)
        widths.append(right - left)
    if not centers:
        raise RuntimeError("Could not find Ren's body center")
    center = float(np.median(centers))
    width = float(np.median(widths))
    return round(center - width / 2), top, round(center + width / 2), bottom


def alpha_bbox(image: Image.Image) -> tuple[int, int, int, int]:
    bbox = image.getchannel("A").getbbox()
    if bbox is None:
        raise RuntimeError("Empty generated frame")
    return bbox


def reference_anchor() -> tuple[float, float, float]:
    bboxes = [body_bbox(Image.open(REFERENCE / f"{index:02d}.png").convert("RGBA")) for index in range(9, 13)]
    height = sum(bottom - top for _, top, _, bottom in bboxes) / len(bboxes)
    center_x = sum((left + right) / 2 for left, _, right, _ in bboxes) / len(bboxes)
    baseline = max(bottom for _, _, _, bottom in bboxes)
    return height, center_x, baseline


def normalize_row(path: Path, target_height: float, target_center_x: float, target_baseline: float) -> list[Image.Image]:
    isolated = [remove_connected_light_background(slot) for slot in split_strip(path)]
    bodies = [body_bbox(frame) for frame in isolated]
    mean_height = sum(bottom - top for _, top, _, bottom in bodies) / len(bodies)
    scale = target_height / mean_height

    normalized: list[Image.Image] = []
    for frame, (body_left, body_top, body_right, body_bottom) in zip(isolated, bodies):
        content_left, content_top, content_right, content_bottom = alpha_bbox(frame)
        content = frame.crop((content_left, content_top, content_right, content_bottom))
        scaled = content.resize(
            (max(1, round(content.width * scale)), max(1, round(content.height * scale))),
            Image.Resampling.LANCZOS,
        )
        body_center_in_content = ((body_left + body_right) / 2) - content_left
        body_bottom_in_content = body_bottom - content_top
        paste_x = round(target_center_x - body_center_in_content * scale)
        paste_y = round(target_baseline - body_bottom_in_content * scale)
        canvas = Image.new("RGBA", (FRAME_SIZE, FRAME_SIZE), (0, 0, 0, 0))
        canvas.alpha_composite(scaled, (paste_x, paste_y))
        normalized.append(canvas)

    return normalized


def fade_edge_vfx(image: Image.Image) -> Image.Image:
    """Fade only pale-blue brush pixels before they reach a frame boundary."""

    rgba = np.asarray(image.convert("RGBA"), dtype=np.uint8).copy()
    rgb = rgba[:, :, :3].astype(np.int16)
    blue = (
        (rgb[:, :, 2] > 150)
        & (rgb[:, :, 2] - rgb[:, :, 0] > 8)
        & (rgb[:, :, 2] >= rgb[:, :, 1])
    )
    yy, xx = np.indices((FRAME_SIZE, FRAME_SIZE))
    edge_distance = np.minimum.reduce((xx, yy, FRAME_SIZE - 1 - xx, FRAME_SIZE - 1 - yy))
    # Keep a full safety gutter: the translucent brush naturally disappears
    # before the hard 256px cell boundary instead of looking clipped there.
    factor = np.clip((edge_distance - 15) / 20, 0, 1)
    rgba[:, :, 3] = np.where(
        blue,
        np.round(rgba[:, :, 3].astype(np.float32) * factor).astype(np.uint8),
        rgba[:, :, 3],
    )
    neutral_light = (
        (rgb.min(axis=2) > 220)
        & ((rgb.max(axis=2) - rgb.min(axis=2)) < 20)
        & (edge_distance < 20)
    )
    rgba[:, :, 3] = np.where(neutral_light, 0, rgba[:, :, 3])
    return Image.fromarray(rgba, "RGBA")


def save_strip(frames: list[Image.Image], path: Path) -> None:
    strip = Image.new("RGBA", (FRAME_SIZE * len(frames), FRAME_SIZE), (0, 0, 0, 0))
    for index, frame in enumerate(frames):
        strip.alpha_composite(frame, (index * FRAME_SIZE, 0))
    strip.save(path)


def save_preview(frames: list[Image.Image], path: Path) -> None:
    cell = 256
    preview = Image.new("RGBA", (cell * 4, cell * 7), (246, 246, 244, 255))
    draw = ImageDraw.Draw(preview)
    tile = 16
    for y in range(0, preview.height, tile):
        for x in range(0, preview.width, tile):
            if (x // tile + y // tile) % 2:
                draw.rectangle((x, y, x + tile - 1, y + tile - 1), fill=(231, 235, 238, 255))
    for index, frame in enumerate(frames):
        x = (index % 4) * cell
        y = (index // 4) * cell
        preview.alpha_composite(frame, (x, y))
    preview.save(path)


def save_gif(frames: list[Image.Image], path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    palette_frames = [frame.convert("RGBA") for frame in frames]
    palette_frames[0].save(
        path,
        save_all=True,
        append_images=palette_frames[1:],
        duration=[105, 80, 80, 145],
        loop=0,
        disposal=2,
        transparency=0,
    )


def main() -> None:
    FRAMES.mkdir(parents=True, exist_ok=True)
    for index in range(1, 21):
        shutil.copy2(REFERENCE / f"{index:02d}.png", FRAMES / f"{index:02d}.png")

    target_height, target_center_x, target_baseline = reference_anchor()
    up = [fade_edge_vfx(frame) for frame in normalize_row(
        SOURCE / "up-right-raw.png", target_height, target_center_x, target_baseline
    )]
    down = [fade_edge_vfx(frame) for frame in normalize_row(
        SOURCE / "down-right-raw.png", target_height, target_center_x, target_baseline
    )]
    for offset, frame in enumerate([*up, *down], start=21):
        frame.save(FRAMES / f"{offset:02d}.png")

    all_frames = [Image.open(FRAMES / f"{index:02d}.png").convert("RGBA") for index in range(1, 29)]
    save_strip(all_frames, OUT / "ronin-pixel-single-sword-v18-strip.png")
    save_preview(all_frames, OUT / "preview.png")
    save_gif(up, OUT / "gifs/ren-slash-up-right-v18.gif")
    save_gif(down, OUT / "gifs/ren-slash-down-right-v18.gif")

    for label, row in (("up-right", up), ("down-right", down)):
        metrics = [body_bbox(frame) for frame in row]
        heights = [bottom - top for _, top, _, bottom in metrics]
        centers = [round((left + right) / 2, 1) for left, _, right, _ in metrics]
        baselines = [bottom for _, _, _, bottom in metrics]
        print(f"{label}: body heights={heights}; centers={centers}; baselines={baselines}")


if __name__ == "__main__":
    main()
