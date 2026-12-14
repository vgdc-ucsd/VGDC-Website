"use client"

import { ImageCrop } from "@/lib/generated/prisma/client";
import { ImageProps } from "next/image"
import SafeImage from "./SafeImage";

/**
  * A Next Image component with cropping that becomes unoptimized on error to avoid 402s when we exceed Image transformation limits
  */
export default function SafeCroppedImage(
  { imageCrop, width, height, omitWrapperDiv = false, divClassName, ...props }:
    ImageProps & {
    width: number,
    height: number,
    imageCrop?: Omit<ImageCrop, "id">,
    /** If used, the image must be in a container with the correct aspect ratio has the overflow-hidden style. */
    omitWrapperDiv?: boolean
    divClassName?: string
  }
) {
  const flushWithHeight = imageCrop && imageCrop.originalAspect > width / height

  const image = <SafeImage
    {...props}
    width={!imageCrop || !flushWithHeight ? width : height * imageCrop.originalAspect}
    height={!imageCrop || flushWithHeight ? height : width / imageCrop.originalAspect}
    style={imageCrop && {
      transformOrigin: "top left",
      transform: `scale(${imageCrop.zoom}) translate(${-100 * imageCrop.offsetX}%, ${-100 * imageCrop.offsetY}%)`,
    }}
  />

  return omitWrapperDiv
    ? image
    : <div className={`overflow-hidden ${divClassName ?? ""}`} style={{ width, height }}>{image}</div>
}
