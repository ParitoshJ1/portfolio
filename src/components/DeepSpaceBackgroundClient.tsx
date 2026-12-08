"use client";

import dynamic from "next/dynamic";

const DeepSpaceBackground = dynamic(() => import("./DeepSpaceBackground"), {
  ssr: false,
});

export function DeepSpaceBackgroundClient() {
  return <DeepSpaceBackground />;
}
