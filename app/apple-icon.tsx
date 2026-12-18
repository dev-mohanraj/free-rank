import { BrandMark } from "@/components/layout/BrandMark";
import { ImageResponse } from "next/og";

export const alt = "FreeRank app icon";
export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(<BrandMark size={size.width} />, { ...size });
}
