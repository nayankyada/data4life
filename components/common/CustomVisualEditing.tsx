"use client";
import {VisualEditing} from "next-sanity/visual-editing";
import {useRouter} from "next/navigation";

const CustomVisualEditing = () => {
  const navigate = useRouter();
  return <VisualEditing refresh={async () => await navigate.refresh()} />;
};

export default CustomVisualEditing;
