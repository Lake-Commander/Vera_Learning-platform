import React from "react";

type CourseVideoProps = {
  source?: { uri?: string };
  allowsFullscreenVideo?: boolean;
};

export function WebView({ source, allowsFullscreenVideo }: CourseVideoProps) {
  return React.createElement("iframe", {
    src: source?.uri,
    title: "Course video",
    allowFullScreen: allowsFullscreenVideo,
    style: { width: "100%", height: "100%", border: 0 },
  });
}
