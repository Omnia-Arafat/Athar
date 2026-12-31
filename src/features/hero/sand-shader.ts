/**
 * Desert sand seen from above at an angle. Two height maps are pressed into it: `tx`, the carved words, revealed from
 * one side by `rev` (`flow` is 1 when they are written from the right, -1 from the left), and `tr`, the visitor's trace.
 * Around `calm` (its middle, then its reach) the wind has laid the ripples down, so the words over them read clearly.
 */
export const SAND_SHADER = `precision highp float;
uniform vec2 res,R;uniform vec4 calm;uniform vec3 O;uniform float T,rev,dep,elev,azi,flow;uniform sampler2D tx,tr;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float mk(vec2 p){vec2 u=p/(2.*R)+.5;float a=texture2D(tx,u).r*smoothstep(rev-.12,rev+.12,p.x*flow);return max(a,texture2D(tr,u).r*.95);}
float rl(vec2 p){float v=mk(p);return dep*(-.075*smoothstep(.3,.82,v)+.02*smoothstep(.03,.2,v)*(1.-smoothstep(.2,.42,v)));}
float cl(vec2 p){vec2 q=(p-calm.xy)/calm.zw;return 1.-.86*exp(-1.3*dot(q,q)*dot(q,q));}
float gr(vec2 p){float w=ns(p*1.1)*4.+ns(p*2.7+7.)*1.6;float s=sin(p.y*30.+p.x*5.+w*2.6);return (s*.5+.5)*(s*.5+.5)*.011*(.35+ns(p*.9+3.))*cl(p)+ns(p*.8)*.09;}
float H(vec2 p){float v=mk(p);return rl(p)+gr(p)*mix(1.,.35,smoothstep(.1,.5,v))+ns(p*95.)*.0016;}
void main(){
 vec2 uv=gl_FragCoord.xy/res,q=(uv*2.-1.)*vec2(res.x/res.y,1.)*.38;
 vec3 f=normalize(vec3(0.,0.,.05)-O),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f);
 vec3 d=f+r*q.x+u*q.y;vec2 p=(O-d*(O.y/d.y)).xz;
 float e=.006,h=H(p);vec3 n=normalize(vec3(h-H(p+vec2(e,0)),e,h-H(p+vec2(0,e))));
 vec3 L=normalize(vec3(cos(azi)*cos(elev),sin(elev),sin(azi)*cos(elev)));
 float sl=L.y/length(L.xz),sh=0.,b=rl(p);vec2 sd=normalize(L.xz);
 float j=h1(gl_FragCoord.xy)*.5+.5;
 for(int i=0;i<14;i++){float s=.013*(float(i)+j);sh=max(sh,smoothstep(0.,.016,rl(p+sd*s)-b-s*sl));}
 float df=max(dot(n,L),0.)/sin(elev);df=mix(df,min(df,.25),sh*.85);
 float v=mk(p);
 vec3 lit=vec3(.945,.835,.63),dk=vec3(.37,.31,.33);
 vec3 c=mix(dk,lit,clamp(df*.86,0.,1.))+vec3(.1,.075,.03)*max(df-1.,0.);
 c*=1.-.16*smoothstep(.45,.95,v);
 float g=h1(floor(p*420.));c*=.955+.09*g;
 float sp=h1(floor(p*260.)+3.);c+=vec3(1.,.9,.7)*step(.9965,sp)*(.25+.25*sin(T*1.5+sp*9000.))*(1.-sh);
 float w=ns(vec2(p.x*1.1-T*.34,p.y*7.+ns(p*2.)*2.))*ns(vec2(p.x*.6-T*.2,p.y*2.));c=mix(c,vec3(.99,.92,.78),smoothstep(.36,.8,w)*.42);
 c=mix(c,vec3(.80,.86,.84),smoothstep(.62,1.05,uv.y)*.55);
 c=mix(c,vec3(.937,.882,.776),1.-smoothstep(0.,.13,uv.y));
 gl_FragColor=vec4(c,1.);}`;
