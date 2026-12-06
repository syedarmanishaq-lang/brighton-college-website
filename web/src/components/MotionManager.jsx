/* MotionManager — React glue for lib/motion.js.
   Mounted once inside SiteChrome (under the Router, so useLocation
   works). Layout effects run before paint, so the curtain covers the
   page swap with no flash of the new page. */
import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { initMotion, onRouteChange } from '../lib/motion.js';

export default function MotionManager() {
  const { pathname } = useLocation();
  useLayoutEffect(() => { initMotion(); }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { onRouteChange(); }, [pathname]);
  return null;
}
