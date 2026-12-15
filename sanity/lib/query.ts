import {groq} from "next-sanity";

export const videoProjection = groq`{
  ...,
  muxVideo {
    ...,
    asset->{
      playbackId
    }
  }
}`;
