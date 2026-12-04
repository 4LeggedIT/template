import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    // The page CSS sets `scroll-behavior: smooth` for in-page anchors; a page change must jump, not glide
    // up from wherever the previous page was scrolled to.
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
};

export default ScrollToTop;
