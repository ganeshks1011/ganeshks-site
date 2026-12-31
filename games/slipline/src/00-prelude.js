"use strict";
/* Input mode: coarse pointer = touch (swipe, no pad ever). Fine pointer
   = desktop: arrow keys / A,D turn, and every hint says so. */
var IS_TOUCH=!!(window.matchMedia&&
  window.matchMedia("(pointer:coarse)").matches);
function phoneWidth(){
  return IS_TOUCH||window.innerWidth<=700||
    (window.screen&&window.screen.width<=700)||
    (window.matchMedia&&window.matchMedia("(max-width:700px)").matches);
}
function driveHint(){return phoneWidth()?"swipe to drive":"arrow keys to drive";}
function takeoverHint(){
  return phoneWidth()?"swipe to take over":"press an arrow key to take over";
}
