import React from "react";
import { Composition } from "remotion";
import { Main3DVideo } from "./Scene3D";
import timelineData from "../public/audio/timeline.json";

export const RemotionRoot: React.FC = () => {
  const fps = 30;
  const durationInFrames = Math.max(90, Math.ceil(timelineData.totalDuration * fps));

  return (
    <Composition
      id="ChibiVideo"
      component={Main3DVideo}
      durationInFrames={durationInFrames}
      fps={fps}
      width={1080}
      height={1920}
      defaultProps={{
        scenes: timelineData.scenes,
      }}
    />
  );
};
