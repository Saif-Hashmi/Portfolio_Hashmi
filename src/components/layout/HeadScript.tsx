/**
 * HEAD SCRIPT — a tiny inline script that runs before the page paints.
 *
 *  1. Adds class "js" to <html>. Scroll-reveal styles only hide content when
 *     this class is present, so visitors (and crawlers) without JavaScript
 *     always see everything.
 *  2. Decides whether the intro PRELOADER plays: only on the first visit in
 *     this browser session, and never with prefers-reduced-motion. If so it
 *     adds class "preloading" (which shows the preloader overlay).
 *     Safety net: the class is removed after 1.6s no matter what (e.g. if
 *     JavaScript loads very slowly), so the intro never exceeds 1.6s.
 *
 * HOW TO CHANGE: turn the preloader off completely → set PRELOADER_ENABLED = false.
 */

const PRELOADER_ENABLED = true;

/* Session key that remembers "intro already played in this tab session". */
export const INTRO_SESSION_KEY = "sh-intro-played";

const script = `(function(){try{var d=document.documentElement;d.classList.add('js');
if(!${PRELOADER_ENABLED})return;
var seen=sessionStorage.getItem('${INTRO_SESSION_KEY}');
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!seen&&!reduce){d.classList.add('preloading');setTimeout(function(){d.classList.remove('preloading')},1600);}
}catch(e){}})();`;

/** HeadScript — place inside <head>. */
export function HeadScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
