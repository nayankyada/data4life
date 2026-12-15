import Link from "next/link";
import {resolveLink, type LinkData} from "@/lib/links";

type Props = {
  link: LinkData | null | undefined;
  className?: string;
};

/** Renders a Sanity `link`: internal pages via next/link, external URLs via <a>. */
export function CmsLink({link, className}: Props) {
  const resolved = resolveLink(link);
  if (!resolved) return null;

  const newTabProps = resolved.newTab ? {target: "_blank", rel: "noopener noreferrer"} : {};

  if (resolved.href.startsWith("/")) {
    return (
      <Link href={resolved.href} className={className} {...newTabProps}>
        {resolved.label}
      </Link>
    );
  }
  return (
    <a href={resolved.href} className={className} {...newTabProps}>
      {resolved.label}
    </a>
  );
}
