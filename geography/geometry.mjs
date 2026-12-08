export const Z=11, WORLD=256*2**Z;
export function project([lon,lat]){const phi=lat*Math.PI/180;return [(lon+180)/360*WORLD,(1-Math.asinh(Math.tan(phi))/Math.PI)/2*WORLD]}
export function extent([w,s,e,n]){const [x,y]=project([w,n]),[right,bottom]=project([e,s]);return {x,y,w:right-x,h:bottom-y}}
export function local(point,box){const [x,y]=project(point);return [x-box.x,y-box.y]}
export function clampView(v,b){const w=Math.min(b.w,Math.max(b.w/4,v.w)),h=w*b.h/b.w;return {x:Math.max(0,Math.min(b.w-w,v.x)),y:Math.max(0,Math.min(b.h-h,v.y)),w,h}}
export function tileRange(b){return {x0:Math.floor(b.x/256),y0:Math.floor(b.y/256),x1:Math.floor((b.x+b.w)/256),y1:Math.floor((b.y+b.h)/256)}}
export function elevation(r,g,b){return r*256+g+b/256-32768}
export function kmPerPixel(lat){return 40075.0167*Math.cos(lat*Math.PI/180)/WORLD}
