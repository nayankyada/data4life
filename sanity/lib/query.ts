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
export const homePageQuery = groq`*[_id == "home" && _type == "home"][0] {
  ...,
}`;
