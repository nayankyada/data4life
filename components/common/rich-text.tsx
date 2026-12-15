/* eslint-disable @typescript-eslint/no-explicit-any */
import {cn} from "@/lib/utils";
import {PortableText} from "next-sanity";
import React, {HTMLAttributes} from "react";
import {SanityImage} from "./image";
import Link from "next/link";

interface Props {
  content: Array<any> | undefined;
  className?: HTMLAttributes<HTMLDivElement>["className"];
}

const RichText: React.FC<Props> = ({content, className}) => {
  const myPortableTextComponents: any = {
    block: {
      normal: (props: any) => {
        return <p className="min-h-lh">{props.children}</p>;
      },
    },
    marks: {
      link: ({value, children}: {value: any; children: React.ReactNode}) => {
        const internal = /^\/(?!\/)/.test(value.href);

        if (internal) return <Link href={value.href}>{children}</Link>;

        return (
          <a href={value.href} target="_blank" rel="noreferrer noopener">
            {children}
          </a>
        );
      },
      textColor: ({value, children}: {value: any; children: React.ReactNode}) => (
        <span style={{color: value.value}}>{children}</span>
      ),
    },
    types: {
      // Inline "Product name": the product's current name (dereferenced in the query)
      productName: ({value}: any) => <>{value?.name ?? ""}</>,
      image: ({value}: any) => {
        return (
          <figure>
            {value && (
              <SanityImage
                src={value}
                alt={value.alt}
                width={1000}
                height={1000}
                className="m-0 max-h-125 w-full object-contain"
              />
            )}
            {value.alt && (
              <figcaption className="border-safety-yellow text-ink-black border-l-2 pl-2 text-sm">
                {value.alt}
              </figcaption>
            )}
          </figure>
        );
      },
    },
  };

  return (
    <div
      className={cn(
        "prose prose-p:my-0 prose-ul:my-0 prose-li:my-0 prose-ol:my-0 prose-h1:my-0 prose-h2:my-0 prose-h3:my-0 prose-h4:my-0 prose-h5:my-0 prose-h6:my-0 max-w-none",
        className,
      )}
    >
      <PortableText value={content} components={myPortableTextComponents} />
    </div>
  );
};

export default RichText;
