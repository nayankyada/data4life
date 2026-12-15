"use client";
import {cn} from "@/lib/utils";
import Hls from "hls.js";
import {useEffect, useRef} from "react";
type VideoPlay = {
  autoPlay?: boolean;
  className?: HTMLVideoElement["className"];
  poster: string;
  controls?: boolean;
  loop: boolean;
  vidUrl: string;
  muted?: boolean;
};
export const MuxVideo = ({
  autoPlay,
  className,
  poster,
  controls,
  loop,
  muted,
  vidUrl,
  ...props
}: VideoPlay) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    let hls: Hls | null = null;
    if (videoRef.current) {
      const {current} = videoRef;
      if (Hls.isSupported()) {
        // This will run in all other modern browsers
        hls = new Hls();
        hls.loadSource(vidUrl);
        hls.attachMedia(current);
      } else if (current.canPlayType("application/vnd.apple.mpegurl")) {
        // Some browers (safari and ie edge) support HLS natively
        current.src = vidUrl;
      } else {
        console.error("This is a legacy browser that doesn't support MSE");
      }
    }

    return () => {
      if (hls) {
        hls.destroy();
      }
    };
  }, [vidUrl, videoRef]);

  return (
    <video
      className={cn("bg-black", className)}
      muted={muted}
      loop={loop}
      ref={videoRef}
      controls={controls}
      poster={poster}
      playsInline
      preload="metadata"
      autoPlay={autoPlay}
      {...props}
    />
  );
};
