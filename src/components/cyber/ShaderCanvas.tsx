"use client";

/**
 * Silk-like animated gradient for the blog story cards.
 *
 * - A small WebGL fragment shader (domain-warped noise lit like folded satin,
 *   with a diagonal sheen) drawn at reduced resolution, so it is cheap.
 * - Rendering runs only while the card is on screen and the tab is visible.
 * - prefers-reduced-motion: one still frame, no animation loop.
 * - No WebGL (or a lost context): the CSS gradient on the card stays visible.
 */
import { useEffect, useRef } from "react";

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform float uSeed;
uniform vec3 uC0;
uniform vec3 uC1;
uniform vec3 uC2;

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<2;i++){v+=a*noise(p);p=p*2.01+vec2(7.1,3.7);a*=.5;}return v;}

// Height field of slow, folded satin.
float height(vec2 p){
  float t=uTime*.045;
  vec2 q=vec2(fbm(p*.55+vec2(t,uSeed)),fbm(p*.55+vec2(4.2-t,1.3+uSeed)));
  float f=fbm(p*.5+1.3*q+vec2(0.,t));
  float w=p.x*.5+p.y*.95+1.5*f;
  return sin(w*1.45+uSeed)*.5+.5;
}

void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  vec2 p=vec2(uv.x*uRes.x/uRes.y,uv.y);
  float e=.02;
  float h=height(p);
  float hx=height(p+vec2(e,0.))-h;
  float hy=height(p+vec2(0.,e))-h;
  vec3 n=normalize(vec3(-hx/e*.45,-hy/e*.45,1.));
  vec3 L=normalize(vec3(-.5,.6,.65));
  float diff=clamp(dot(n,L),0.,1.);
  vec3 H=normalize(L+vec3(0.,0.,1.));
  float spec=pow(clamp(dot(n,H),0.,1.),46.);
  // Diagonal sheen sweeping from the lower left towards the upper right.
  float d=dot(uv-vec2(.05,.0),normalize(vec2(.8,.6)));
  float sheen=smoothstep(.0,.5,d)*(1.-smoothstep(.5,1.0,d));
  float k=clamp(pow(h,2.0)+(diff-.5)*1.1+sheen*.2-.05,0.,1.);
  vec3 col=mix(uC0,uC1,smoothstep(.05,.8,k));
  col+=uC2*(spec*.55+sheen*sheen*.1);
  // Lift the bottom a little and settle the corners, like the reference.
  col=mix(col,mix(col,uC1*1.45,.5),smoothstep(.55,0.,uv.y));
  col*=1.-.3*smoothstep(.4,1.1,length(uv-vec2(.5))*1.2);
  col*=mix(.8,1.,smoothstep(0.,.9,(1.-uv.y)*.55+uv.y*.6));
  gl_FragColor=vec4(col,1.);
}
`;

const PALETTES: [number[], number[], number[]][] = [
  // Greyscale silk: blog cards stay monochrome (base, mid fold, highlight).
  // graphite
  [[0.05, 0.05, 0.05], [0.34, 0.34, 0.34], [0.86, 0.86, 0.86]],
  // charcoal
  [[0.03, 0.03, 0.03], [0.26, 0.26, 0.26], [0.76, 0.76, 0.76]],
  // slate grey
  [[0.07, 0.07, 0.07], [0.42, 0.42, 0.42], [0.92, 0.92, 0.92]],
];

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

export function ShaderCanvas({ palette, seed }: { palette: number; seed: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return; // CSS gradient fallback stays

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram();
    if (!vs || !fs || !prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const [c0, c1, c2] = PALETTES[palette % PALETTES.length];
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    gl.uniform1f(gl.getUniformLocation(prog, "uSeed"), (seed % 7) * 1.7 + 2.0);
    gl.uniform3fv(gl.getUniformLocation(prog, "uC0"), c0);
    gl.uniform3fv(gl.getUniformLocation(prog, "uC1"), c1);
    gl.uniform3fv(gl.getUniformLocation(prog, "uC2"), c2);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const SCALE = 0.5; // render at half resolution; the gradient is smooth
    let visible = false;
    let raf = 0;
    let lastDraw = 0;
    const start = performance.now();
    const STILL_TIME = 12 + seed * 3.1; // frame used for reduced motion

    const resize = () => {
      const w = Math.max(2, Math.round(canvas.clientWidth * SCALE * Math.min(window.devicePixelRatio || 1, 2)));
      const h = Math.max(2, Math.round(canvas.clientHeight * SCALE * Math.min(window.devicePixelRatio || 1, 2)));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };

    const draw = (time: number) => {
      resize();
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.dataset.ready = "1";
    };

    const frame = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      // ~30 fps is plenty for a slow gradient.
      if (now - lastDraw >= 33) {
        lastDraw = now;
        draw(((now - start) / 1000) + seed * 3.1);
      }
      raf = requestAnimationFrame(frame);
    };

    const kick = () => {
      if (reduce) {
        draw(STILL_TIME);
        return;
      }
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
        if (visible) kick();
        else if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { rootMargin: "80px" },
    );
    io.observe(canvas);

    const onVisibility = () => kick();
    document.addEventListener("visibilitychange", onVisibility);

    const ro = new ResizeObserver(() => {
      if (reduce && visible) draw(STILL_TIME);
    });
    ro.observe(canvas);

    const onLost = (e: Event) => {
      e.preventDefault();
      delete canvas.dataset.ready; // reveals the CSS fallback again
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };
    canvas.addEventListener("webglcontextlost", onLost);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onLost);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [palette, seed]);

  return <canvas ref={canvasRef} className="cy-story-canvas" aria-hidden="true" />;
}
