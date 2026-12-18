/* The Orange mark. Draw one bevelled slice, then turn and twist copies of it
   around a shared axis. All dimensions are in units of the ring radius. */
function makeRing(canvas) {
  const gl = canvas.getContext('webgl2', {alpha:true, antialias:true});
  if (!gl) return null;
  const program = gl.createProgram();
  function compile(kind, source) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  const slices = 80;
  compile(gl.VERTEX_SHADER, `#version 300 es
    layout(location=0) in vec3 pos;
    layout(location=1) in vec3 norm;
    layout(location=2) in float edge;
    uniform vec3 turn;
    out vec3 normal, outer, point;
    out float radius, top, gap;
    mat2 rot(float a){
      float c=cos(a),s=sin(a);
      return mat2(c,s,-s,c);
    }
    vec3 view(vec3 p) {
      p.yz=rot(turn.x)*p.yz;
      p.xy=rot(turn.y)*p.xy;
      return p;
    }
    void main(){
      float t = float(gl_InstanceID)*6.2831853/${slices}.0;
      vec3 u=vec3(cos(t+turn.z),sin(t+turn.z),0.);
      vec3 v=vec3(0.,0.,1.);
      vec3 w=vec3(-u.y,u.x,0.);
      mat2 twist=rot(0.5*t+0.4);
      mat3 basis=mat3(u*twist[0].x+v*twist[0].y,u*twist[1].x+v*twist[1].y,w);
      point=view(u+basis*pos);
      outer=view(u);
      top=(basis*pos).z;
      normal=view(basis*norm);
      gap=(basis*pos).x;
      radius=edge;
      gl_Position=vec4(point.xy/1.605,-point.z*.5,1.);
    }`);
  compile(gl.FRAGMENT_SHADER, `#version 300 es
    precision highp float;
    in vec3 normal, outer, point;
    in float radius, top, gap;
    out vec4 frag;
    void main(){
      vec3 n=normalize(normal);
      vec3 l=normalize(vec3(-.47,.8,.38));
      vec3 v=vec3(0.,0.,1.);
      float key=dot(l,n);
      float spec=pow(max(dot(n,normalize(l+v)),0.),24.);
      float rim=1.-max(n.z,0.);
      float light=.39 + .25*key + .19*point.y + .09*point.z + .12*top + .22*gap;
      float occlusion = mix(.24,1.,smoothstep(.45,1.,radius));
      light*=occlusion;
      light+=smoothstep(.966,1.,radius)*(.14+.06*key);
      vec3 base=mix(vec3(.29,.017,.003),vec3(.97,.185,.011),smoothstep(.01,.41,light));
      base=mix(base,vec3(1.,.351,.012),smoothstep(.36,.62,light));
      base=mix(base,vec3(1.,.71,.36),smoothstep(.60,1.22,light));
      base+=vec3(1.,.78,.48)*(.27*spec+.095*pow(rim,3.))*occlusion;
      float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
      frag=vec4(base+(grain-.5)*.026,1.);
    }`);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const turn=gl.getUniformLocation(program,'turn');
  const vertices=[],indices=[];
  const segments=48, rx=.51, ry=.35, bevel=.015, half=.016;
  function layer(r,depth,normalAngle){
    const b=vertices.length/7;
    for(let k=0;k<segments;k++){
      const a=2*Math.PI*k/segments, x=Math.cos(a), y=Math.sin(a);
      const scale=Math.pow(x**4+y**4,-.25);
      const nx=x**3/rx,ny=y**3/ry;
      const normalScale=Math.cos(normalAngle)/Math.hypot(nx,ny);
      vertices.push(x*scale*rx*r,y*scale*ry*r,depth,
                    nx*normalScale,ny*normalScale,Math.sin(normalAngle),r);
      if(b>0){
        const i=b+k,j=b+(k+1)%segments;
        indices.push(i-segments,j-segments,i, i,j-segments,j);
      }
    }
  }
  for(const s of [-1,1]){
    const face=[0,.6,.84].map(r=>[r,s*half,s*Math.PI/2]);
    const lip=Array.from({length:5},(_,k)=>{
      const a=(4-k)*Math.PI/8;
      return [1-(1-Math.cos(a))*bevel/ry,s*(half-bevel+bevel*Math.sin(a)),s*a];
    });
    const path=[...face,...lip];
    if(s>0) path.reverse();
    path.forEach(row=>layer(...row));
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  [3,3,1].forEach((size,i)=>{
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,size,gl.FLOAT,false,28,12*i);
  });
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);
  return (tilt=.75, angle=.6, spin=-.4)=>{
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(turn,tilt,angle,spin);
    gl.drawElementsInstanced(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0,slices);
  };
}
