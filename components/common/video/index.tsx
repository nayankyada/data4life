import {getPosterUrl, getVideoToPlayUrl} from "@/lib/utils";
import type {Video as SanityVideo} from "@/sanity.types";
import {MuxVideo} from "./muxVideo";
import VideoEmbed from "./videoEmbed";

/**
 * Schema `Video` with `muxVideo.asset` dereferenced.
 * Unlike images (urlForImage works from `_ref` alone), Mux needs `asset->{playbackId}`.
 */
export type VideoData = Omit<SanityVideo, "muxVideo"> & {
  muxVideo?: {
    _type: "mux.video";
    asset?: {playbackId?: string | null} | null;
  } | null;
};

export type VideoProps = {
  data: VideoData;
  className?: string;
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
  controls?: boolean;
  background?: boolean;
  title?: string;
};

const Video = ({
  data,
  className,
  autoPlay,
  muted,
  loop = false,
  controls = true,
  background,
  title,
}: VideoProps) => {
  const playbackId = data.muxVideo?.asset?.playbackId;
  const videoUrl = data.videoUrl?.trim();

  if (playbackId) {
    return (
      <MuxVideo
        vidUrl={getVideoToPlayUrl(playbackId)}
        poster={getPosterUrl(playbackId)}
        autoPlay={autoPlay}
        muted={muted}
        loop={loop}
        controls={controls}
        className={className}
      />
    );
  }

  if (videoUrl) {
    return (
      <VideoEmbed
        src={videoUrl}
        className={className}
        autoplay={autoPlay}
        muted={muted}
        loop={loop}
        controls={controls}
        background={background}
        title={title}
      />
    );
  }

  return null;
};

export default Video;
