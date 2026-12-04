/* cine-gl.js - scene 3 develop shader (preview branch only).
   Raw WebGL1, no library: two textures, one pass, scroll-driven progress. */
(function(){
"use strict";
var VS = "attribute vec2 p;varying vec2 vUv;void main(){vUv=p*0.5+0.5;gl_Position=vec4(p,0.0,1.0);}";
var FS = [
"precision mediump float;",
"varying vec2 vUv;",
"uniform sampler2D uSrc;uniform sampler2D uRes;",
"uniform float uP;uniform float uTime;uniform vec2 uCanvas;uniform vec2 uSrcA;uniform vec2 uResA;uniform vec2 uOrigin;uniform vec2 uSrcS;",
"float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}",
"float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);",
" float a=hash(i),b=hash(i+vec2(1.,0.)),c=hash(i+vec2(0.,1.)),d=hash(i+vec2(1.,1.));",
" return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}",
"vec2 cover(vec2 uv,vec2 img){float ca=uCanvas.x/uCanvas.y;float ia=img.x/img.y;",
" vec2 s=ca>ia?vec2(1.0,ia/ca):vec2(ca/ia,1.0);return (uv-0.5)*s+0.5;}",
"void main(){",
" vec2 ruv=cover(vUv,uResA);",
" vec2 suv=(vUv-0.5)/uSrcS+0.5;",
" float inside=step(0.0,suv.x)*step(suv.x,1.0)*step(0.0,suv.y)*step(suv.y,1.0);",
" vec3 src=texture2D(uSrc,clamp(suv,0.001,0.999)).rgb;",
" vec3 ground=vec3(0.055,0.048,0.042);",
" src=mix(ground,src,inside);",
" float d=length((vUv-uOrigin)*vec2(1.0,1.12));",
" float n=noise(vUv*3.1+vec2(0.0,uTime*0.015))*0.5+noise(vUv*6.7)*0.3+noise(vUv*13.0)*0.12;",
" float keylight=smoothstep(0.95,0.15,vUv.x)*0.10+smoothstep(0.9,0.2,vUv.y)*0.06;",
" float edge=(1.0-d*1.22)+n*0.26+keylight;",
" float m=smoothstep(uP-0.045,uP+0.045,edge);",
" vec3 res=texture2D(uRes,ruv).rgb;",
" float band=exp(-pow((edge-uP)*22.0,2.0))*(1.0-smoothstep(0.9,1.0,uP));",
" vec3 col=mix(src,res,m);",
" col+=band*vec3(1.0,0.42,0.16)*0.22;",
" float grain=hash(vUv*uCanvas+fract(uTime)*97.0)-0.5;",
" col+=grain*mix(0.010,0.020,smoothstep(0.2,0.9,uP));",
" gl_FragColor=vec4(col,1.0);}"
].join("\n");

function Compile(gl,type,src){
  var s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn('cine-gl shader',gl.getShaderInfoLog(s));return null;}
  return s;
}
window.CINEGL = {
  create: function(canvas){
    var gl=canvas.getContext('webgl',{antialias:false,alpha:false,premultipliedAlpha:false})||canvas.getContext('experimental-webgl');
    if(!gl) return null;
    var vs=Compile(gl,gl.VERTEX_SHADER,VS), fs=Compile(gl,gl.FRAGMENT_SHADER,FS);
    if(!vs||!fs) return null;
    var pr=gl.createProgram();gl.attachShader(pr,vs);gl.attachShader(pr,fs);gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){console.warn('cine-gl link');return null;}
    gl.useProgram(pr);
    var buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    var loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    var U={p:gl.getUniformLocation(pr,'uP'),t:gl.getUniformLocation(pr,'uTime'),
           c:gl.getUniformLocation(pr,'uCanvas'),sa:gl.getUniformLocation(pr,'uSrcA'),ra:gl.getUniformLocation(pr,'uResA'),o:gl.getUniformLocation(pr,'uOrigin'),ss:gl.getUniformLocation(pr,'uSrcS')};
    function tex(img){
      var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
      return t;
    }
    return {
      gl:gl,
      setTextures:function(srcImg,resImg){
        gl.activeTexture(gl.TEXTURE0);var t1=tex(srcImg);gl.uniform1i(gl.getUniformLocation(pr,'uSrc'),0);
        gl.activeTexture(gl.TEXTURE1);var t2=tex(resImg);gl.uniform1i(gl.getUniformLocation(pr,'uRes'),1);
        gl.uniform2f(U.sa,srcImg.width,srcImg.height);
        canvas.__srcW=srcImg.width;canvas.__srcH=srcImg.height;canvas.__srcFit=0.62;
        gl.uniform2f(U.ra,resImg.width,resImg.height);
      },
      setOrigin:function(x,y){gl.uniform2f(U.o,x,y);},
      draw:function(p,time){
        var dpr=Math.min(window.devicePixelRatio||1,2);
        var w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr);
        if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}
        gl.uniform2f(U.c,w,h);
        if(canvas.__srcW){
          var fit=Math.min(w/canvas.__srcW,h/canvas.__srcH)*(canvas.__srcFit||0.62);
          gl.uniform2f(U.ss, canvas.__srcW*fit/w, canvas.__srcH*fit/h);
        }
        gl.uniform1f(U.p,p);gl.uniform1f(U.t,time);
        gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      }
    };
  }
};
})();
