import { useEffect } from "react";
import HoverLinks from "./HoverLinks";
import Lenis from "lenis";
import "./styles/Navbar.css";


export let lenis: Lenis | null = null;

const Navbar = () => {
  useEffect(() => {
    // Initialize Lenis smooth scroll
    const scroll = new Lenis({
      autoRaf: true,
      duration: 1.7,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1.7,
      touchMultiplier: 2,
      infinite: false,
    });

    lenis = scroll;
    if (!document.querySelector(".main-active")) scroll.stop();

    return () => {
      scroll.destroy();
      lenis = null;
    };
  }, []);

  function navigate(event: React.MouseEvent<HTMLAnchorElement>) {
    if (window.innerWidth <= 1024 || !lenis) return;
    const target = document.getElementById(event.currentTarget.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    lenis.scrollTo(target, { duration: 1.5 });
  }

  return (
    <>
      <div className="header">
        <a
          href="mailto:baiaiKouun@gmail.com"
          className="navbar-connect"
          data-cursor="disable"
        >
          baiaiKouun@gmail.com
        </a>
        <ul>
          <li>
            <a onClick={navigate} href="#what-i-do">
              <HoverLinks text="about" />
            </a>
          </li>
          <li>
            <a onClick={navigate} href="#work">
              <HoverLinks text="work" />
            </a>
          </li>
        </ul>
      </div>

      <div className="nav-fade"></div>
    </>
  );
};

export default Navbar;
