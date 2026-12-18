import { useEffect, useRef } from "react";
import gsap from "gsap";
import "./styles/Cursor.css";

const Cursor = () => {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursor = cursorRef.current!;
    const media = gsap.matchMedia();
    media.add("(min-width: 600px) and (any-pointer: fine)", () => {
      const options = { duration: 0.28, ease: "power3.out" };
      const moveX = gsap.quickTo(cursor, "x", options);
      const moveY = gsap.quickTo(cursor, "y", options);

      function move(event: MouseEvent) {
        const disabled = event.target instanceof Element &&
          event.target.closest('[data-cursor="disable"]');
        cursor.classList.toggle("cursor-disable", Boolean(disabled));
        moveX(event.clientX);
        moveY(event.clientY);
      }

      document.addEventListener("mousemove", move);
      return () => document.removeEventListener("mousemove", move);
    });
    return () => media.revert();
  }, []);

  return <div className="cursor-main" ref={cursorRef} aria-hidden="true" />;
};

export default Cursor;
