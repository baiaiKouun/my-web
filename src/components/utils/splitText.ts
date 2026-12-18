import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TextSplitter } from "../../utils/textSplitter";

gsap.registerPlugin(ScrollTrigger);

export default function setSplitText() {
  const media = gsap.matchMedia();
  media.add("(min-width: 900px)", () => {
    const splits = Array.from(document.querySelectorAll(".title"), (title) => {
      const split = new TextSplitter(title, { type: "chars,lines" });
      gsap.fromTo(
        split.chars,
        { autoAlpha: 0, y: 80, rotate: 10 },
        {
          autoAlpha: 1,
          scrollTrigger: {
            trigger: title.parentElement?.parentElement,
            toggleActions: "play pause resume reverse",
            start: () => window.innerWidth <= 1024 ? "top 60%" : "20% 60%",
          },
          duration: 0.8,
          ease: "power2.inOut",
          y: 0,
          rotate: 0,
          stagger: 0.03,
        }
      );
      return split;
    });
    return () => splits.forEach((split) => split.revert());
  });
  return () => media.revert();
}
