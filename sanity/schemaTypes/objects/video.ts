import {defineField, defineType} from "sanity";

type VideoParent = {
  muxVideo?: {_type?: string; asset?: unknown} | null;
  videoUrl?: string | null;
};

const isVimeoOrYoutubeUrl = (value: string) =>
  /(?:youtube\.com|youtu\.be|youtube-nocookie\.com|vimeo\.com)/i.test(value.trim());

const hasMuxVideo = (value: VideoParent["muxVideo"]) => Boolean(value?.asset);

const hasVideoUrl = (value: VideoParent["videoUrl"]) =>
  typeof value === "string" && Boolean(value.trim());

export default defineType({
  name: "video",
  title: "Video",
  type: "object",
  description: "Enter a one of the following: Vimeo or YouTube URL or a Mux video",
  fields: [
    defineField({
      name: "muxVideo",
      title: "Mux Video",
      type: "mux.video",
      description: "Enter a Mux video",
      // Only lock when the other field is set and this one is empty — if both are set, keep editable so one can be cleared
      readOnly: ({parent, value}) =>
        hasVideoUrl((parent as VideoParent | undefined)?.videoUrl) &&
        !hasMuxVideo(value as VideoParent["muxVideo"]),
      validation: (Rule) =>
        Rule.custom((value, context) => {
          const parent = context.parent as VideoParent | undefined;
          const muxFilled = hasMuxVideo(value as VideoParent["muxVideo"]);
          const urlFilled = hasVideoUrl(parent?.videoUrl);

          if (!muxFilled && !urlFilled) {
            return "Add a Mux video or a Video URL";
          }
          if (muxFilled && urlFilled) {
            return "Use either Mux Video or Video URL, not both";
          }
          return true;
        }),
    }),
    defineField({
      name: "videoUrl",
      title: "Video URL",
      type: "string",
      description: "Enter one of the following: Vimeo or YouTube URL",
      readOnly: ({parent, value}) =>
        hasMuxVideo((parent as VideoParent | undefined)?.muxVideo) && !hasVideoUrl(value),
      validation: (Rule) =>
        Rule.custom((value, context) => {
          const parent = context.parent as VideoParent | undefined;
          const muxFilled = hasMuxVideo(parent?.muxVideo);
          const urlFilled = hasVideoUrl(value);

          if (!muxFilled && !urlFilled) {
            return "Add a Mux video or a Video URL";
          }
          if (muxFilled && urlFilled) {
            return "Use either Mux Video or Video URL, not both";
          }
          if (urlFilled && typeof value === "string" && !isVimeoOrYoutubeUrl(value)) {
            return "Must be a Vimeo or YouTube URL";
          }
          return true;
        }),
    }),
  ],
});
