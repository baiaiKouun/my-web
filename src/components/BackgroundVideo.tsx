import { useEffect, useRef } from "react";

interface BackgroundVideoProps {
  src?: string;
  poster?: string;
  className?: string;
}

export default function BackgroundVideo({
  src = "/video/video.webm",
  poster,
  className,
}: BackgroundVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current!;
    const observer = new IntersectionObserver((entries) => {
      if (entries[entries.length - 1].isIntersecting) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
    observer.observe(video);
    return () => {
      observer.disconnect();
      video.pause();
    };
  }, [src]);

  return (
    <video
      ref={ref}
      className={className}
      loop
      muted
      playsInline
      preload="none"
      aria-hidden="true"
      poster={poster}
      src={src}
    />
  );
}
