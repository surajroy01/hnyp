def sub(f,a,b):
    s=open(f).read(); assert s.count(a)==1,(a,s.count(a)); open(f,'w').write(s.replace(a,b))
w='src/world.jsx';m='src/main.jsx'
# cabins: no upper slab, wider seat, hung in front of the rim so it doesn't cross the couple
sub(w,'<M p={[0,.25,0]} s={[1.7,.2,1.2]} c="#4b35a0"/>','')
sub(w,'<M p={[0,-1.1,0]} s={[1.5,.25,1]} c="#6d4bc4"/>','<M p={[0,-1.1,0]} s={[1.8,.25,1.2]} c="#6d4bc4"/>')
sub(w,'Math.sin(b)*WHEEL.r,0)','Math.sin(b)*WHEEL.r,.9)')
# longer jhula so he can lie down
sub(w,'{[-2,2].map(x=><M key={x} p={[x,2.2,0]}','{[-2.3,2.3].map(x=><M key={x} p={[x,2.2,0]}')
sub(w,'s={[4.6,.3,.4]}','s={[5.2,.3,.4]}')
sub(w,'{[-1.2,1.2].map(x=><M key={x} p={[x,-1.6,0]}','{[-1.75,1.75].map(x=><M key={x} p={[x,-1.6,0]}')
sub(w,'s={[2.7,.2,.9]}','s={[3.6,.2,.9]}')
sub(w,'s={[2.7,1,.15]}','s={[3.6,1,.15]}')
sub(m,"function place(g,x,y,z,ry,swing=0){g.position.set(x,y,z);g.rotation.y=ry;","function place(g,x,y,z,ry,swing=0,sit=false){g.position.set(x,y,z);g.rotation.set(0,ry,0);")
sub(m,"c.rotation.x=c.position.x>0?swing:-swing","c.rotation.x=sit?-1.45:c.position.x>0?swing:-swing")
sub(m,"place(a,11.4,yy,zz,0,-1.4);place(b,12.6,yy,zz,0,-1.4);eye=V(17,3.5,14);at=V(12,2,6)",
 "place(b,13.1,yy,zz-.15,0,0,true);place(a,11.55,yy+1.05,zz+.3,0);a.rotation.z=-Math.PI/2;a.scale.setScalar(.8);b.scale.setScalar(1);eye=V(13.2,3.2,12.5);at=V(12.2,1.5,6)")
sub(m,"yy=WHEEL.c[1]+Math.sin(q)*WHEEL.r-1,z=WHEEL.c[2];place(a,x-.35,yy,z,0);place(b,x+.35,yy,z,0);",
 "yy=WHEEL.c[1]+Math.sin(q)*WHEEL.r-1.33,z=WHEEL.c[2]+.9;place(a,x-.4,yy,z,0,0,true);place(b,x+.4,yy,z,0,0,true);")
sub(m,"place(a,x-ox,.35,z-oz,h,-1.4);place(b,x+ox,.35,z+oz,h,-1.4);","place(a,x-ox,.35,z-oz,h,0,true);place(b,x+ox,.35,z+oz,h,0,true);")
sub(m,"if(mode!=='ferris'){","if(mode!=='ferris'&&mode!=='swing'){")
# wider view on tall screens
sub(m,"const {mode}=use.getState();const a=him.current","const {mode}=use.getState();const fov=Math.min(78,Math.max(50,50/Math.pow(camera.aspect,.6)));if(Math.abs(camera.fov-fov)>.1){camera.fov=fov;camera.updateProjectionMatrix()}const a=him.current")
open('src/game.css','a').write("""@media(max-width:600px){.sound input{width:64px}.note{top:58px;font-size:14px;padding:10px 14px;width:86vw}.panel h2{font-size:17px}.bottom{white-space:normal;width:92vw}.pill{padding:12px 20px}.hint{display:none}.letter{padding:24px 18px}.final em{font-size:30px}}
@media(max-height:500px){.note{top:52px;font-size:13px;padding:8px 14px}.panel h2{font-size:15px;margin:0 0 6px}.bottom{bottom:calc(12px + env(safe-area-inset-bottom))}.stick{bottom:14px}.hint{display:none}.intro h1{font-size:26px}.final{top:4vh}.final h2{font-size:30px}.final em{font-size:24px}.letter{max-height:74vh;padding:16px 24px}}
""")
