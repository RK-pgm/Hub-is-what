(function(){
'use strict';
window.HamsterLight={setup(renderer,scene,T){
 let generator,tex;
 try{
  const w=256,h=128,data=new Float32Array(w*h*4);
  const boxes=[
   [-.65,.52,.56,.34,.27,4.8,1,.88,.72],
   [.68,.28,.67,.23,.42,3.2,.76,.86,1],
   [.08,.82,-.56,.46,.23,4.0,1,.75,.49]
  ];
  const dir=new T.Vector3(),center=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3();
  const frames=boxes.map(([x,y,z,sw,sh,p,r,g,b])=>{
   center.set(x,y,z).normalize();right.crossVectors(new T.Vector3(0,1,0),center).normalize();up.crossVectors(center,right).normalize();
   return {c:center.clone(),r:right.clone(),u:up.clone(),sw,sh,p,color:[r,g,b]}
  });
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const phi=(x+.5)/w*Math.PI*2,theta=(y+.5)/h*Math.PI;
   dir.set(-Math.sin(theta)*Math.cos(phi),Math.cos(theta),Math.sin(theta)*Math.sin(phi));
   const k=4*(y*w+x);let R=.075,G=.070,B=.065;
   for(const f of frames){
    const z=dir.dot(f.c);if(z<=0)continue;
    const X=Math.abs(dir.dot(f.r)/z)/f.sw,Y=Math.abs(dir.dot(f.u)/z)/f.sh;
    const edge=Math.max(X,Y),v=f.p*Math.max(0,Math.min(1,(1.06-edge)*12));
    R+=v*f.color[0];G+=v*f.color[1];B+=v*f.color[2]
   }
   data[k]=R;data[k+1]=G;data[k+2]=B;data[k+3]=1
  }
  tex=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType);
  tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.LinearSRGBColorSpace;
  tex.minFilter=tex.magFilter=T.NearestFilter;tex.needsUpdate=true;
  generator=new T.PMREMGenerator(renderer);const env=generator.fromEquirectangular(tex);
  scene.environment=env.texture;generator.dispose();tex.dispose()
 }catch(e){if(generator)generator.dispose();if(tex)tex.dispose();console.warn('Studio environment unavailable',e)}
}};
})();
