import {cn} from "@/lib/utils";
import {HTMLProps} from "react";

export type VideoEmbedProps = {
  /** Vimeo or YouTube URL, or a bare video ID */
  src: string;
  className?: HTMLProps<HTMLElement>["className"];
  iframeClassName?: HTMLProps<HTMLIFrameElement>["className"];
  title?: string;
  autoplay?: boolean;
  muted?: boolean;
  loop?: boolean;
  controls?: boolean;
  /** Background-style embed (hides UI, for decorative loops) */
  background?: boolean;
};

type Provider = "vimeo" | "youtube";

function detectProvider(src: string): Provider {
  const trimmed = src.trim();

  if (/(?:youtube\.com|youtu\.be|youtube-nocookie\.com)/i.test(trimmed)) {
    return "youtube";
  }

  if (/vimeo\.com/i.test(trimmed) || /^\d+$/.test(trimmed)) {
    return "vimeo";
  }

  // Bare YouTube video IDs are 11 chars (letters, digits, _-)
  if (/^[\w-]{11}$/.test(trimmed)) {
    return "youtube";
  }

  return "vimeo";
}

function toVimeoPlayerUrl(src: string): URL {
  const trimmed = src.trim();

  if (trimmed.includes("player.vimeo.com")) {
    return new URL(trimmed);
  }

  const watchMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (watchMatch) {
    const url = new URL(`https://player.vimeo.com/video/${watchMatch[1]}`);
    try {
      const source = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
      const hash = source.searchParams.get("h");
      if (hash) {
        url.searchParams.set("h", hash);
      }
    } catch {
      // ignore invalid optional query on non-URL ids
    }
    return url;
  }

  if (/^\d+$/.test(trimmed)) {
    return new URL(`https://player.vimeo.com/video/${trimmed}`);
  }

  return new URL(trimmed);
}

function toYoutubePlayerUrl(src: string): URL {
  const trimmed = src.trim();

  if (trimmed.includes("youtube.com/embed/") || trimmed.includes("youtube-nocookie.com/embed/")) {
    return new URL(trimmed);
  }

  if (/^[\w-]{11}$/.test(trimmed)) {
    return new URL(`https://www.youtube.com/embed/${trimmed}`);
  }

  try {
    const source = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
    const host = source.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      const id = source.pathname.split("/").filter(Boolean)[0];
      if (id) {
        return new URL(`https://www.youtube.com/embed/${id}`);
      }
    }

    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      const pathMatch = source.pathname.match(/\/(?:shorts|live|embed|v)\/([\w-]{11})/);
      if (pathMatch) {
        return new URL(`https://www.youtube.com/embed/${pathMatch[1]}`);
      }

      const id = source.searchParams.get("v");
      if (id) {
        return new URL(`https://www.youtube.com/embed/${id}`);
      }
    }
  } catch {
    // fall through
  }

  return new URL(trimmed);
}

function buildEmbedUrl(
  src: string,
  {
    autoplay,
    muted,
    loop,
    controls,
    background,
  }: Pick<VideoEmbedProps, "autoplay" | "muted" | "loop" | "controls" | "background">,
): string {
  const provider = detectProvider(src);

  if (provider === "youtube") {
    const url = toYoutubePlayerUrl(src);
    const videoId = url.pathname.split("/").pop();

    if (background) {
      url.searchParams.set("autoplay", "1");
      url.searchParams.set("mute", "1");
      url.searchParams.set("controls", "0");
      url.searchParams.set("loop", "1");
      if (videoId) {
        url.searchParams.set("playlist", videoId);
      }
    } else {
      if (autoplay) {
        url.searchParams.set("autoplay", "1");
      }
      if (muted) {
        url.searchParams.set("mute", "1");
      }
      if (loop) {
        url.searchParams.set("loop", "1");
        if (videoId) {
          url.searchParams.set("playlist", videoId);
        }
      }
      if (controls === false) {
        url.searchParams.set("controls", "0");
      } else if (controls === true) {
        url.searchParams.set("controls", "1");
      }
    }

    return url.toString();
  }

  const url = toVimeoPlayerUrl(src);

  url.searchParams.set("dnt", "1");
  if (background) {
    url.searchParams.set("background", "1");
  }
  if (autoplay) {
    url.searchParams.set("autoplay", "1");
  }
  if (muted) {
    url.searchParams.set("muted", "1");
  }
  if (loop) {
    url.searchParams.set("loop", "1");
  }
  if (controls === false) {
    url.searchParams.set("controls", "0");
  } else if (controls === true) {
    url.searchParams.set("controls", "1");
  }

  return url.toString();
}

export default function VideoEmbed({
  src,
  className,
  iframeClassName,
  title = "Video",
  autoplay,
  muted,
  loop,
  controls,
  background,
}: VideoEmbedProps) {
  const embedSrc = buildEmbedUrl(src, {autoplay, muted, loop, controls, background});

  return (
    <div className={cn("relative aspect-video w-full overflow-hidden bg-black", className)}>
      <iframe
        src={embedSrc}
        title={title}
        className={cn("absolute inset-0 h-full w-full border-0 bg-black", iframeClassName)}
        allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </div>
  );
}
