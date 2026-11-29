/* eslint-disable @next/next/no-img-element -- local data-URL previews can't go through the image optimizer */
import Image, { type ImageProps } from "next/image";
import { isLocalImage } from "@/lib/admin/image";

type AdminImageProps = Omit<ImageProps, "src"> & { src: string };

/** `next/image` for remote photos, a plain `<img>` for locally selected (data URL) previews. */
export function AdminImage({ src, alt, className, fill, sizes, priority: _priority, ...rest }: AdminImageProps) {
  void _priority;
  if (isLocalImage(src)) {
    return (
      <img
        src={src}
        alt={alt}
        className={className}
        style={fill ? { position: "absolute", inset: 0, width: "100%", height: "100%" } : undefined}
      />
    );
  }
  return <Image src={src} alt={alt} className={className} fill={fill} sizes={sizes} {...rest} />;
}
