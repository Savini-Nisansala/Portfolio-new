import './style.css';

/* Savini Nisansala — Multimedia & Creative Portfolio (Vite + vanilla JS) */
"use strict";
var $=function(s){return document.querySelector(s)};
var $$=function(s){return Array.prototype.slice.call(document.querySelectorAll(s))};
var reduced=false;

/* ---- WebGL Aurora + Falling Stars Background ---- */
(function initAuroraAndStars(){
  var auroraCanvas=$("#aurora-canvas");
  if(window.THREE&&auroraCanvas){
    try{
      var scene=new window.THREE.Scene();
      var camera=new window.THREE.OrthographicCamera(-1,1,1,-1,0,1);
      var renderer=new window.THREE.WebGLRenderer({canvas:auroraCanvas,antialias:false,alpha:true});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
      renderer.setSize(window.innerWidth,window.innerHeight,false);

      var material=new window.THREE.ShaderMaterial({
        uniforms:{
          iTime:{value:0},
          iResolution:{value:new window.THREE.Vector2(window.innerWidth,window.innerHeight)}
        },
        vertexShader:"void main(){gl_Position=vec4(position,1.0);}",
        fragmentShader:[
          "uniform float iTime;",
          "uniform vec2 iResolution;",
          "#define NUM_OCTAVES 3",
          "float rand(vec2 n){return fract(sin(dot(n,vec2(12.9898,4.1414)))*43758.5453);}",
          "float noise(vec2 p){vec2 ip=floor(p);vec2 u=fract(p);u=u*u*(3.0-2.0*u);float res=mix(mix(rand(ip),rand(ip+vec2(1.0,0.0)),u.x),mix(rand(ip+vec2(0.0,1.0)),rand(ip+vec2(1.0,1.0)),u.x),u.y);return res*res;}",
          "float fbm(vec2 x){float v=0.0;float a=0.3;vec2 shift=vec2(100.0);mat2 rot=mat2(cos(0.5),sin(0.5),-sin(0.5),cos(0.50));for(int i=0;i<NUM_OCTAVES;++i){v+=a*noise(x);x=rot*x*2.0+shift;a*=0.4;}return v;}",
          "void main(){",
          "  vec2 shake=vec2(sin(iTime*1.2)*0.005,cos(iTime*2.1)*0.005);",
          "  vec2 uv=((gl_FragCoord.xy+shake*iResolution.xy)-iResolution.xy*0.5)/iResolution.y;",
          "  mat2 rot=mat2(6.0,-4.0,4.0,6.0);",
          "  vec2 p=uv*rot;",
          "  vec2 downFlow=vec2(0.0,iTime*0.35)*rot;",
          "  vec2 v;vec4 o=vec4(0.0);",
          "  float f=2.0+fbm(p+downFlow*3.5)*0.55;",
          "  for(float i=0.0;i++<35.0;){",
          "    v=p+cos(i*i+(iTime*0.9+uv.y*2.4+uv.x*0.35)*0.35+i*vec2(13.0,11.0))*3.5+vec2(sin(iTime*2.5+i)*0.003,cos(iTime*2.8-i)*0.003);",
          "    float tailNoise=fbm(v+downFlow*1.8+vec2(0.0,i))*0.35*(1.0-(i/35.0));",
          "    vec4 auroraColors=vec4(0.1+0.3*sin(i*0.2+iTime*0.4),0.3+0.5*cos(i*0.3+iTime*0.5),0.7+0.3*sin(i*0.4+iTime*0.3),1.0);",
          "    vec4 currentContribution=auroraColors*exp(sin(i*i+iTime*1.1+uv.y*2.2))/length(max(v,vec2(v.x*f*0.015,v.y*1.5)));",
          "    float thinnessFactor=smoothstep(0.0,1.0,i/35.0)*0.6;",
          "    o+=currentContribution*(1.0+tailNoise*0.8)*thinnessFactor;",
          "  }",
          "  o=tanh(pow(o/100.0,vec4(1.6)));",
          "  gl_FragColor=o*1.5;",
          "}"
        ].join("\n")
      });

      var geometry=new window.THREE.PlaneGeometry(2,2);
      var mesh=new window.THREE.Mesh(geometry,material);
      scene.add(mesh);

      function animateAurora(){
        requestAnimationFrame(animateAurora);
        material.uniforms.iTime.value+=0.016;
        renderer.render(scene,camera);
      }
      window.addEventListener("resize",function(){
        renderer.setSize(window.innerWidth,window.innerHeight,false);
        material.uniforms.iResolution.value.set(window.innerWidth,window.innerHeight);
      });
      animateAurora();
    }catch(e){}
  }

  var starsCanvas=$("#stars-canvas");
  if(starsCanvas&&starsCanvas.getContext){
    var ctx=starsCanvas.getContext("2d");
    var w=0,h=0,stars=[],meteors=[];
    var darkPalette=["242,239,232","233,180,76","255,75,46","55,200,180"];
    var lightPalette=["25,23,31","150,105,13","255,75,46","55,200,180"];
    function pickColor(isLight){
      var pal=isLight?lightPalette:darkPalette;
      var r=Math.random();
      if(r<0.55)return pal[0];
      if(r<0.75)return pal[1];
      if(r<0.9)return pal[2];
      return pal[3];
    }
    var SHARED_ANGLE=Math.PI*0.36;
    var DIR_X=Math.cos(SHARED_ANGLE);
    var DIR_Y=Math.sin(SHARED_ANGLE);
    function makeStar(randomY){
      var speed=0.45+Math.random()*0.75;
      return {
        x:randomY?Math.random()*w:Math.random()*(w*1.2)-w*0.2,
        y:randomY?Math.random()*h:-10-Math.random()*80,
        r:0.6+Math.random()*1.5,
        vx:DIR_X*speed,
        vy:DIR_Y*speed,
        alpha:0.25+Math.random()*0.6,
        twinkle:0.012+Math.random()*0.025,
        phase:Math.random()*Math.PI*2,
        colorIdx:Math.random()<0.55?0:(Math.random()<0.5?1:(Math.random()<0.5?2:3))
      };
    }
    function makeMeteor(randomY){
      var speed=4.8+Math.random()*4.2;
      return {
        x:randomY?Math.random()*w:Math.random()*(w*1.2)-w*0.25,
        y:randomY?Math.random()*h:-20-Math.random()*160,
        vx:DIR_X*speed,
        vy:DIR_Y*speed,
        len:55+Math.random()*70,
        r:1.1+Math.random()*1.1,
        alpha:0.45+Math.random()*0.45,
        colorIdx:Math.random()<0.45?0:(Math.random()<0.5?1:(Math.random()<0.5?2:3))
      };
    }
    function resizeStars(){
      w=starsCanvas.width=window.innerWidth;
      h=starsCanvas.height=window.innerHeight;
      var count=Math.min(95,Math.max(40,Math.floor((w*h)/20000)));
      stars=[];meteors=[];
      for(var i=0;i<count;i++)stars.push(makeStar(true));
      var meteorCount=Math.min(9,Math.max(4,Math.floor(w/220)));
      for(var j=0;j<meteorCount;j++)meteors.push(makeMeteor(true));
    }
    function drawStars(){
      ctx.clearRect(0,0,w,h);
      var isLight=document.documentElement.getAttribute("data-theme")==="light";
      var pal=isLight?lightPalette:darkPalette;
      for(var i=0;i<stars.length;i++){
        var s=stars[i];
        s.y+=s.vy;
        s.x+=s.vx;
        s.phase+=s.twinkle;
        if(s.y>h+10){stars[i]=makeStar(false);}
        if(s.x<-10)s.x=w+10;
        if(s.x>w+10)s.x=-10;
        var a=s.alpha*(0.6+0.4*Math.sin(s.phase));
        ctx.fillStyle="rgba("+pal[s.colorIdx]+","+a.toFixed(3)+")";
        ctx.beginPath();
        ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
        ctx.fill();
      }
      for(var j=0;j<meteors.length;j++){
        var m=meteors[j];
        m.x+=m.vx;
        m.y+=m.vy;
        if(m.y-m.len>h||m.x-m.len>w){meteors[j]=makeMeteor(false);continue;}
        var mag=Math.hypot(m.vx,m.vy)||1;
        var tx=m.x-(m.vx/mag)*m.len;
        var ty=m.y-(m.vy/mag)*m.len;
        var rgb=pal[m.colorIdx];
        var grad=ctx.createLinearGradient(tx,ty,m.x,m.y);
        grad.addColorStop(0,"rgba("+rgb+",0)");
        grad.addColorStop(0.7,"rgba("+rgb+","+(m.alpha*0.45).toFixed(3)+")");
        grad.addColorStop(1,"rgba("+rgb+","+m.alpha.toFixed(3)+")");
        ctx.strokeStyle=grad;
        ctx.lineWidth=m.r;
        ctx.lineCap="round";
        ctx.beginPath();
        ctx.moveTo(tx,ty);
        ctx.lineTo(m.x,m.y);
        ctx.stroke();

        ctx.fillStyle="rgba("+rgb+","+Math.min(1,m.alpha+0.2).toFixed(3)+")";
        ctx.beginPath();
        ctx.arc(m.x,m.y,m.r*1.15,0,Math.PI*2);
        ctx.fill();
      }
      requestAnimationFrame(drawStars);
    }
    window.addEventListener("resize",resizeStars);
    resizeStars();
    drawStars();
  }
})();

/* theme */
var themeBtn=$("#themeBtn");
if(window.matchMedia("(prefers-color-scheme: light)").matches){document.documentElement.setAttribute("data-theme","light");themeBtn.textContent="☀";}
themeBtn.addEventListener("click",function(){
  var cur=document.documentElement.getAttribute("data-theme");
  var next=cur==="dark"?"light":"dark";document.documentElement.setAttribute("data-theme",next);themeBtn.textContent=next==="dark"?"☾":"☀";
});

/* toast + copy */
var toast=$("#toast"),toastTimer=null;
function showToast(msg){toast.textContent=msg;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(function(){toast.classList.remove("show")},2200);}
function copyText(text,msg){
  function done(){showToast(msg||"Copied to clipboard");}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(done,function(){fallback()});}
  else fallback();
  function fallback(){
    var ta=document.createElement("textarea");ta.value=text;ta.style.position="fixed";ta.style.opacity="0";
    document.body.appendChild(ta);ta.select();
    try{document.execCommand("copy");done();}catch(e){showToast("Copy failed — select the text manually");}
    document.body.removeChild(ta);
  }
}

/* typewriter hooks */
var hooks=[
  "“Creativity begins with an idea. Stories bring it to life.”",
  "“From promotional scripts to visual storytelling on screen.”",
  "“Creative writing, video production, and brand design.”",
  "“Every frame starts with a story worth telling.”"
];
var typeEl=$("#typeText"),hi=0,ci=0,deleting=false;
function typeTick(){
  var line=hooks[hi];
  if(!deleting){ci++;if(ci>=line.length){ci=line.length;deleting=true;typeEl.textContent=line;setTimeout(typeTick,2100);return;}}
  else{ci--;if(ci<=0){ci=0;deleting=false;hi=(hi+1)%hooks.length;}}
  typeEl.textContent=line.slice(0,ci);
  setTimeout(typeTick,deleting?26:52);
}
if(reduced){typeEl.textContent=hooks[0];}else{typeTick();}

/* counters */
function animateCount(el){
  var target=parseInt(el.getAttribute("data-count"),10),start=null;
  if(isNaN(target))return;
  if(reduced){el.textContent=target;return;}
  function step(ts){if(!start)start=ts;var p=Math.min((ts-start)/1200,1);el.textContent=Math.round(target*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(step);}
  requestAnimationFrame(step);
}
var statsObs=new IntersectionObserver(function(entries){
  entries.forEach(function(e){if(e.isIntersecting){$$("[data-count]").forEach(animateCount);statsObs.disconnect();}});
},{threshold:.1,rootMargin:'0px 0px 12% 0px'});
statsObs.observe($("#stats"));

/* marquee */
var words=["Creative Writing","Scriptwriting","Video Production","Post-Production","Visual Storytelling","Graphic Design","Content Development","Digital Media"];
var seq=words.map(function(w){return "<span>"+w+"</span><b>✦</b>"}).join("");
$("#marquee").innerHTML=seq+seq;

/* reveal */
var revObs=new IntersectionObserver(function(entries){
  entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");revObs.unobserve(e.target);}});
},{threshold:.12});
$$(".reveal").forEach(function(el){revObs.observe(el)});
setTimeout(function(){$$(".reveal").forEach(function(el){el.classList.add("in")});},3500);

/* ---- selected projects ---- */
var captionEn="Independently developed bilingual social media captions for the Career Development Workshop organized by the Career Guidance Unit of the University of Vocational Technology. The content was written to introduce the event, communicate its purpose, and engage the audience through an event photography album.";
var captionSi="අනාගත වෘත්තීය ලෝකය ජයගන්නට සූදානම් වන අපේම විද්‍යාර්ථීන් වෙනුවෙන්, වෘත්තීය තාක්ෂණ විශ්වවිද්‍යාලයේ වෘත්තීය මාර්ගෝපදේශන ඒකකය මගින් සංවිධානය කරන ලද \"වෘත්තීය සංවර්ධන වැඩමුළුව\" දෙසැම්බර් 03 වන දින විශ්වවිද්‍යාලයීය ශ්‍රවණාගාරයේදී සාර්ථකව පැවැත්විණි.\n\nඑම අවස්ථාවේ සොඳුරු මතකයන් කැමරා කාචයේ සටහන් වූ අයුරු... 📸✨";

var ilPoyaFull="අද උතුම් වූ ඉල් පුන් පෝහෝ දිනයයි!! 🌕☸️✨\n\n"+
"අද දිනය බෞද්ධයන් හට ඉතාමත් වැදගත් සිදුවීම් රාශියක් සිදුවූ වැදගත් පොහොය දිනයකි.\n\n"+
"▪ මෛත්‍රී බෝධිසත්වයන් වහන්සේ ගෞතම බුදුරජාණන් වහන්සේගෙන් නියත විවරණ ලැබීම.\n"+
"▪ සැරියුත් මහ රහතන් වහන්සේ තම මෑණියන්ට ධර්මය දේශනා කර, උන්වහන්සේගේ උපන් ගම වූ නාලා ග්‍රාමයේදී පිරිනිවන් පෑම.\n"+
"▪ ප්‍රථම රහතන් වහන්සේලා හැට නම ධර්ම ප්‍රචාරය සඳහා ලොව පුරා පිටත් කර හැරීම.\n"+
"▪ භික්ෂූන් වහන්සේලාට කඨින චීවර පූජා කළ හැකි කාලය අවසන් වීම.\n"+
"▪ අනුරාධපුර ථූපාරාම මහා සෑයේ මුල්ගල තැබීම සිදු වූ දිනය වීම.\n"+
"▪ පෙර වස් එළඹ සිටි භික්ෂූන් වහන්සේලාගේ වස් පවාරණය සිදුවීම.\n\n"+
"ආදිය ඒ අතර සුවිශේෂී තැනක් ගනී.\n\n"+
"Original Writing – English\n\n"+
"Today is the sacred Il Full Moon Poya Day!! 🌕☸️✨\n\n"+
"A deeply sacred day in Buddhist history commemorating:\n\n"+
"▪ Bodhisatta Maitriya receiving Vivarana (assurance of future Buddhahood).\n"+
"▪ Venerable Sariputta Maha Thera attaining Parinibbana.\n"+
"▪ The first sixty Arahants setting out to spread the Dhamma.\n"+
"▪ The end of the Vas season and final day for Kathina robe offerings.\n"+
"▪ The foundation stone of the Thuparamaya Stupa being laid.\n\n"+
"May this Poya bring peace, compassion, and wisdom to you and your loved ones. 🙏☸️✨";

var projects=[
 {id:1,cat:"writing",tag:"Creative Writing & Scriptwriting",title:"Freshers' Welcome – Coming Soon Promotional Video",
  role:"Scriptwriter",
  logline:"Wrote the promotional script for the Freshers' Welcome Coming Soon teaser video, building anticipation for the upcoming university event.",
  hook:"Published promotional video available on Facebook.",
  link:"https://www.facebook.com/share/v/1SjMmp57Du/",
  linkLabel:"View on Facebook ↗",
  beats:[["ROLE","Scriptwriter — developed the promotional video script."],["FORMAT","Coming Soon promotional teaser video."],["PLATFORM","Published on Facebook."]],
  excerpt:"Original promotional video link:\nhttps://www.facebook.com/share/v/1SjMmp57Du/"},
 {id:2,cat:"writing",tag:"Creative Writing & Scriptwriting",title:"Sixers – Cricket Tournament Promotional Video",
  role:"Scriptwriter",
  logline:"Scripted the promotional reel for the Sixers Cricket Tournament to build excitement and announce the event.",
  hook:"Published promotional reel available on Facebook.",
  link:"https://www.facebook.com/share/r/1Hrz7HoW41/",
  linkLabel:"View on Facebook ↗",
  beats:[["ROLE","Scriptwriter — crafted the promotional reel script."],["FORMAT","Tournament promotional video reel."],["PLATFORM","Published on Facebook."]],
  excerpt:"Original promotional reel link:\nhttps://www.facebook.com/share/r/1Hrz7HoW41/"},
 {id:3,cat:"writing",tag:"Creative Writing & Scriptwriting",title:"Career Development Workshop – Event Caption",
  role:"Individual Creative Writer",
  lang:"Sinhala and English",
  logline:captionEn,
  hook:"අනාගත වෘත්තීය ලෝකය ජයගන්නට සූදානම් වන අපේම විද්‍යාර්ථීන් වෙනුවෙන්... (Dec 03 · UoVT)",
  beats:[["ROLE","Individual Creative Writer."],["LANGUAGE","Sinhala and English (Bilingual)."],["PURPOSE","Introduce the Career Development Workshop organized by the Career Guidance Unit (UoVT) and accompany the event photography album."]],
  excerpt:"English Overview:\n"+captionEn+"\n\nSinhala Caption:\n"+captionSi},
 {id:4,cat:"writing",tag:"Creative Writing & Scriptwriting",title:"Il Full Moon Poya Day – Social Media Post",
  role:"Content Writer",
  lang:"Sinhala and English",
  logline:"Bilingual social media article commemorating the sacred significance of Il Full Moon Poya Day in Sinhala and English.",
  hook:"අද උතුම් වූ ඉල් පුන් පෝහෝ දිනයයි!! 🌕☸️✨ / Today is the sacred Il Full Moon Poya Day!!",
  beats:[["ROLE","Content Writer."],["LANGUAGE","Sinhala and English (Bilingual)."],["CONTENT","Highlights the key Buddhist historical events associated with Il Full Moon Poya Day."]],
  excerpt:ilPoyaFull},
 {id:5,cat:"design",tag:"Graphic Design",title:"Brew & Blow – Brand Logo Design",
  role:"Logo Designer",
  tagline:"Slip into a picker.",
  image:"/projects/logo.jpeg",
  logline:"Designed the brand logo for Brew & Blow, paired with the tagline “Slip into a picker.”",
  hook:"Tagline: “Slip into a picker.”",
  beats:[["ROLE","Logo Designer."],["TAGLINE","Slip into a picker."],["DELIVERABLE","Brand logo design (logo.jpeg)."]],
  excerpt:""},
 {id:6,cat:"video",tag:"Video Production & Creative Media",title:"KALHARA MAL – MUSIC VIDEO",
  projectType:"Individual Academic Multimedia Project",
  role:"Scriptwriter · Videographer · Video Editor",
  duration:"Approximately 4 minutes",
  image:"https://img.youtube.com/vi/A2bt3RKSuqw/hqdefault.jpg",
  thumbCover:true,
  youtubeId:"A2bt3RKSuqw",
  link:"https://youtu.be/A2bt3RKSuqw",
  linkLabel:"Watch on YouTube ↗",
  btnLabel:"Watch Full Video",
  logline:"Independently developed the creative concept and script, handled the videography, and completed the video editing for this music video as part of an academic multimedia assignment.",
  hook:"Individual Academic Multimedia Project · Duration: Approximately 4 minutes",
  beats:[["PROJECT TYPE","Individual Academic Multimedia Project."],["MY ROLE","Scriptwriter · Videographer · Video Editor."],["DURATION","Approximately 4 minutes."],["YOUTUBE","https://youtu.be/A2bt3RKSuqw"]],
  excerpt:""},
 {id:7,cat:"web",tag:"Web Development",title:"Student Registration & Management System",
  projectType:"Academic Web Development Project · IMBS Green Campus",
  role:"Individual Developer",
  tech:"PHP, MySQL, HTML, CSS",
  image:"/projects/student-management-system/student-search.png",
  logline:"Developed a web-based Student Registration and Management System as an individual semester final project at IMBS Green Campus. The system was designed to manage student information through an interactive web interface.",
  hook:"Semester Final Project · IMBS Green Campus · PHP, MySQL, HTML, CSS",
  beats:[
    ["PROJECT LEVEL","Semester Final Project · IMBS Green Campus (Individual Developer)."],
    ["KEY FEATURES","Student Registration, Student Information Management, Search Student by NIC, View Student Details, Update Student Records, Delete Student Records, and MySQL Database Integration."],
    ["CONTRIBUTIONS","Independently designed and developed the system, implemented the PHP backend functionality, integrated the MySQL database, and created the user interface for managing student records."],
    ["SKILLS","PHP Web Development, MySQL Database Management, CRUD Operations, Backend Development, Frontend Interface Design, Database Integration."]
  ],
  excerpt:"PROJECT OVERVIEW\nDeveloped a web-based Student Registration and Management System as an individual semester final project at IMBS Green Campus.\n\nKEY FEATURES\n• Student Registration\n• Student Information Management\n• Search Student by NIC\n• View Student Details\n• Update Student Records\n• Delete Student Records\n• MySQL Database Integration\n\nTECHNOLOGIES: PHP, MySQL, HTML, CSS"}
];
var cats=[
  ["all","All Projects"],
  ["writing","Creative Writing & Scriptwriting"],
  ["video","Video Production & Creative Media"],
  ["design","Graphic Design"],
  ["web","Web Development"]
];
var filtersEl=$("#filters"),gridEl=$("#workGrid");
cats.forEach(function(c){
  var b=document.createElement("button");b.type="button";b.className="chip";b.textContent=c[1];
  b.setAttribute("aria-pressed",c[0]==="all"?"true":"false");b.dataset.cat=c[0];
  b.addEventListener("click",function(){
    $$("#filters .chip").forEach(function(x){x.setAttribute("aria-pressed","false")});
    b.setAttribute("aria-pressed","true");renderWork(c[0]);
  });
  filtersEl.appendChild(b);
});
function renderWork(cat){
  gridEl.innerHTML="";
  projects.filter(function(p){return cat==="all"||p.cat===cat}).forEach(function(p){
    var card=document.createElement("article");card.className="work-card";
    var roleLine="<p class='work-role'><strong>Role:</strong> "+p.role+(p.lang?" · <strong>Language:</strong> "+p.lang:"")+(p.tech?" · <strong>Tech:</strong> "+p.tech:"")+(p.tagline?" · <strong>Tagline:</strong> “"+p.tagline+"”":"")+(p.duration?" · <strong>Duration:</strong> "+p.duration:"")+"</p>";
    var imgHtml=p.image?"<div class='work-thumb"+(p.thumbCover?" is-cover":"")+"'><img src='"+p.image+"' alt='"+p.title+"'></div>":"";
    var openText=p.btnLabel||"View Details";
    var actions="<div class='work-actions'>"+
      "<button type='button' class='cert-btn"+(p.youtubeId?" primary-link":"")+"' data-open-project='"+p.id+"'>"+openText+"</button>"+
      (p.link?"<a class='cert-btn"+(p.youtubeId?"":" primary-link")+"' href='"+p.link+"' target='_blank' rel='noopener noreferrer'>"+p.linkLabel+"</a>":"")+
      "</div>";
    card.innerHTML=
      "<span class='tag'>"+p.tag+"</span>"+
      imgHtml+
      "<h3>"+p.title+"</h3>"+
      roleLine+
      "<p>"+p.logline+"</p>"+
      "<p class='hook'>"+p.hook+"</p>"+
      actions;
    card.querySelector("[data-open-project]").addEventListener("click",function(){openModal(p)});
    gridEl.appendChild(card);
  });
}
renderWork("all");

/* modal */
var overlay=$("#overlay");
function openModal(p){
  $("#modalTag").textContent=p.tag+" · "+(p.projectType||p.role);
  $("#modalTitle").textContent=p.title;
  $("#modalLogline").textContent=p.logline;
  $("#modalBeats").innerHTML=p.beats.map(function(b){return "<li><b>"+b[0]+"</b>"+b[1]+"</li>"}).join("");
  if(p.youtubeId){
    $("#modalExcerpt").innerHTML=
      "<div class='video-embed-wrap'><iframe src='https://www.youtube.com/embed/"+p.youtubeId+"?rel=0' title='"+p.title+"' allow='accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share' referrerpolicy='strict-origin-when-cross-origin' allowfullscreen></iframe></div>"+
      "<div class='cert-modal-links'><a class='btn primary' href='"+p.link+"' target='_blank' rel='noopener noreferrer'>"+p.linkLabel+"</a></div>";
  }else if(p.image){
    $("#modalExcerpt").innerHTML=
      "<div class='cert-preview-wrap'><img class='cert-preview-img' src='"+p.image+"' alt='"+p.title+"'></div>"+
      (p.tagline?"<p style='margin-top:12px'><strong>Tagline:</strong> "+p.tagline+"</p>":"")+
      (p.excerpt?"<p class='project-text-pre' style='margin-top:16px'>"+p.excerpt.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")+"</p>":"");
  }else{
    $("#modalExcerpt").innerHTML=
      "<p class='project-text-pre'>"+p.excerpt.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")+"</p>"+
      (p.link?"<p style='margin-top:14px'><a class='btn primary' href='"+p.link+"' target='_blank' rel='noopener noreferrer'>"+p.linkLabel+"</a></p>":"");
  }
  $("#modalMeta").innerHTML="<span>Role: "+p.role+"</span>"+(p.duration?"<span>Duration: "+p.duration+"</span>":"")+(p.lang?"<span>Language: "+p.lang+"</span>":"")+(p.tech?"<span>Tech: "+p.tech+"</span>":"")+(p.tagline?"<span>Tagline: "+p.tagline+"</span>":"");
  $("#modalExcerpt").style.display="block";
  overlay.classList.add("open");$("#modalClose").focus();
}
function closeModal(){
  overlay.classList.remove("open");
  $("#modalExcerpt").innerHTML="";
}
$("#modalClose").addEventListener("click",closeModal);
overlay.addEventListener("click",function(e){if(e.target===overlay)closeModal();});
document.addEventListener("keydown",function(e){if(e.key==="Escape")closeModal();});

/* ---- story arc ---- */
var arc=[
 {name:"Hook",when:"0–3 seconds",title:"Capture attention from the first beat.",
  body:"Whether in a promotional video, a caption, or an opening shot, the first moment must spark curiosity and invite the audience in immediately.",
  meter:92,meterLabel:"Opening attention — illustrative",
  paper:"<p class='scene'>EXT. CAMPUS GROUNDS — DAY</p><p class='char'>PROMO TEASER</p><p style='text-align:center'>“A new chapter begins.<br>Are you ready for what's next?”</p><p class='red'>↳ hook lands immediately. build energy.</p>"},
 {name:"Tension",when:"The middle",title:"Build momentum and visual rhythm.",
  body:"Layer visual cues, pacing, and narrative questions so the audience stays invested through the heart of the story.",
  meter:74,meterLabel:"Mid-story engagement — illustrative",
  paper:"<p class='scene'>MONTAGE — ACTION &amp; SOUND</p><p>Quick cuts. Rising music. Every shot moves the story forward without wasted frames.</p><p class='red'>↳ pacing holds attention through the middle.</p>"},
 {name:"Twist",when:"The turn",title:"Deliver the core message with impact.",
  body:"Bring the story's central idea into sharp focus — turning curiosity into a clear emotional or informative reveal.",
  meter:81,meterLabel:"Peak engagement at the reveal — illustrative",
  paper:"<p class='char'>ON-SCREEN TITLE</p><p style='text-align:center'>“One team. One vision.<br>Every frame tells the story.”</p><p class='red'>↳ central message lands cleanly.</p>"},
 {name:"Payoff",when:"Final beat",title:"Leave a lasting impression and clear action.",
  body:"Close with a memorable final visual, tagline, or call to action that rewards the viewer and invites them to take the next step.",
  meter:68,meterLabel:"Completion &amp; action — illustrative",
  paper:"<p class='char'>END CARD</p><p style='text-align:center'>“Coming Soon.<br>Save the date.”</p><p class='red'>↳ clear payoff and call to action.</p>"}
];
var arcIdx=0,arcStepsEl=$("#arcSteps");
arc.forEach(function(a,i){
  var b=document.createElement("button");b.type="button";b.className="arc-step";
  b.innerHTML="<small>"+a.when+"</small>"+(i+1)+". "+a.name;
  b.setAttribute("aria-pressed",i===0?"true":"false");
  b.addEventListener("click",function(){setArc(i)});
  arcStepsEl.appendChild(b);
});
function setArc(i){
  arcIdx=i;var a=arc[i];
  $$("#arcSteps .arc-step").forEach(function(x,j){x.setAttribute("aria-pressed",j===i?"true":"false")});
  $("#arcTitle").textContent=a.title;
  $("#arcBody").textContent=a.body;
  $("#arcMeterFill").style.width=a.meter+"%";
  $("#arcMeterLabel").textContent=a.meter+"% — "+a.meterLabel;
  $("#arcPaper").innerHTML=a.paper;
  $("#arcNext").textContent=i===arc.length-1?"↺ Back to the Hook":"Next beat →";
}
$("#arcNext").addEventListener("click",function(){setArc((arcIdx+1)%arc.length)});
setArc(0);

/* ---- chart ---- */
var platforms=[
 {id:"youtube",name:"YouTube",color:"#ff4b2e",read:"<b>YouTube:</b> structured openings and visual pacing carry viewers through longer storytelling. Illustrative curve."},
 {id:"shorts",name:"Shorts",color:"#e9b44c",read:"<b>Shorts:</b> tight hooks and fast visual rhythm deliver the full story in under a minute. Illustrative curve."},
 {id:"reels",name:"Reels",color:"#37c8b4",read:"<b>Reels:</b> emotion, music sync, and relatable captions drive shares and saves. Illustrative curve."}
];
var legendEl=$("#chartLegend");
platforms.forEach(function(p,i){
  var b=document.createElement("button");b.type="button";b.style.color=p.color;
  b.innerHTML="<span class='dot' style='background:"+p.color+"'></span><span style='color:var(--ink)'>"+p.name+"</span>";
  b.setAttribute("aria-pressed",i===0?"true":"false");
  b.addEventListener("click",function(){setPlatform(p,b)});
  legendEl.appendChild(b);
});
function setPlatform(p,btn){
  $$("#chartLegend button").forEach(function(x){x.setAttribute("aria-pressed","false")});
  btn.setAttribute("aria-pressed","true");
  platforms.forEach(function(q){
    var line=document.getElementById("line-"+q.id);
    line.style.opacity=q.id===p.id?"1":".18";
    line.style.strokeWidth=q.id===p.id?"4.5":"3";
  });
  $("#chartRead").innerHTML=p.read;
}
setPlatform(platforms[0],legendEl.children[0]);

/* ---- creative writing ---- */
var scripts=[
 {name:"Career Workshop Caption",meta:"Individual Creative Writer · Sinhala & English",
  text:captionEn+"\n\n"+captionSi},
 {name:"Il Poya Day Article",meta:"Content Writer · Sinhala & English",
  text:ilPoyaFull}
];
var tabsEl=$("#scriptTabs"),scriptIdx=0;
scripts.forEach(function(s,i){
  var b=document.createElement("button");b.type="button";b.className="tab";b.textContent=s.name;
  b.setAttribute("aria-pressed",i===0?"true":"false");
  b.addEventListener("click",function(){setScript(i)});
  tabsEl.appendChild(b);
});
function setScript(i){
  scriptIdx=i;var s=scripts[i];
  $$("#scriptTabs .tab").forEach(function(x,j){x.setAttribute("aria-pressed",j===i?"true":"false")});
  $("#scriptPre").textContent=s.text;
  var words=s.text.trim().split(/\s+/).length;
  $("#scriptMeta").textContent=s.meta+" · "+words+" words";
}
setScript(0);
$("#copyScript").addEventListener("click",function(){copyText(scripts[scriptIdx].text,"Excerpt copied — paste it anywhere");});

/* ---- brief builder ---- */
function briefText(){
  var name=$("#briefName").value.trim()||"[Your name]";
  var type=$("#briefType").value;
  var idea=$("#briefIdea").value.trim()||"[Your idea — goals, audience, and style]";
  var when=$("#briefWhen").value.trim()||"[Timeline]";
  return "PROJECT BRIEF — SAVINI NISANSALA\n\n"+
    "FROM: "+name+"\n"+
    "DISCIPLINE: "+type+"\n"+
    "TIMELINE: "+when+"\n\n"+
    "PROJECT DETAILS:\n"+idea+"\n\n"+
    "Let's collaborate to bring this idea to life.";
}
function refreshBrief(){
  var t=briefText();
  $("#briefOut").textContent=t;
  $("#mailBrief").href="mailto:savininisansala0521@gmail.com?subject="+encodeURIComponent("Project inquiry — "+$("#briefType").value)+"&body="+encodeURIComponent(t);
}
["briefName","briefType","briefIdea","briefWhen"].forEach(function(id){
  document.getElementById(id).addEventListener("input",refreshBrief);
  document.getElementById(id).addEventListener("change",refreshBrief);
});
refreshBrief();
$("#copyBrief").addEventListener("click",function(){copyText(briefText(),"Brief copied — send it anywhere");});

/* ---- certificates & achievements (with PDF / image preview) ---- */
var certificates=[
  {id:"aws-foundations",type:"Cloud Certification",title:"AWS Academy Graduate – Cloud Foundations",org:"AWS Academy",meta:"Verified Course Completion",file:"/certificates/"+encodeURIComponent("AWS_Academy_Graduate___Cloud_Foundations___Training_Badge_Badge20260816-21-rruswe.pdf")},
  {id:"aws-architecting",type:"Cloud Certification",title:"AWS Academy Graduate – Cloud Architecting",org:"AWS Academy",meta:"Verified Course Completion",file:"/certificates/"+encodeURIComponent("AWS_Academy_Graduate___Cloud_Architecting___Training_Badge_Badge20261005-22-ioz1dk.pdf")},
  {id:"imbs-dit",type:"Academic Diploma",title:"Diploma in Information Technology",org:"IMBS Green Campus",meta:"GPA 3.86 – Merit Pass",file:"/certificates/"+encodeURIComponent("Diploma in Information Technology .pdf")},
  {id:"icreatve-2026",type:"Achievement",title:"Letter of Appreciation – iCREATVE 2026",org:"UoVT",meta:"University of Vocational Technology",file:"/certificates/"+encodeURIComponent("Letter of Appreciation – Organizing Committee Member  iCREATVE 2026.pdf")},
  {id:"gfu-service",type:"Industry Training",title:"GFU Service Letter",org:"Government Film Unit",meta:"Trainee – Video Production & Post-Production (Jan–Mar 2025)",file:"/certificates/"+encodeURIComponent("Service Letter  Department of Government Information.pdf")}
];
var certGridEl=$("#certGrid");
function isImageFile(path){return /\.(png|jpe?g|webp|gif)$/i.test(path);}
function openCertPreview(c){
  $("#modalTag").textContent=c.type+" · "+c.org;
  $("#modalTitle").textContent=c.title;
  $("#modalLogline").textContent=c.meta;
  $("#modalBeats").innerHTML="";
  $("#modalExcerpt").style.display="block";
  if(isImageFile(c.file)){
    $("#modalExcerpt").innerHTML=
      "<div class='cert-preview-wrap'><img class='cert-preview-img' src='"+c.file+"' alt='"+c.title+"'></div>"+
      "<div class='cert-modal-links'>"+
        "<a class='btn' href='"+c.file+"' target='_blank' rel='noopener noreferrer'>View Full Image ↗</a>"+
        "<a class='btn primary' href='"+c.file+"' download>Download Certificate ↓</a>"+
      "</div>";
  }else{
    $("#modalExcerpt").innerHTML=
      "<div class='cert-preview-wrap'><iframe class='cert-preview-frame' src='"+c.file+"' title='"+c.title+" PDF preview'></iframe></div>"+
      "<div class='cert-modal-links'>"+
        "<a class='btn' href='"+c.file+"' target='_blank' rel='noopener noreferrer'>Open PDF in New Tab ↗</a>"+
        "<a class='btn primary' href='"+c.file+"' download>Download Certificate ↓</a>"+
      "</div>";
  }
  $("#modalMeta").innerHTML="<span>"+c.org+"</span><span>"+c.meta+"</span>";
  overlay.classList.add("open");$("#modalClose").focus();
}
function renderCertificates(){
  if(!certGridEl)return;
  certGridEl.innerHTML="";
  certificates.forEach(function(c){
    var isImg=isImageFile(c.file);
    var card=document.createElement("article");
    card.className="cert-card reveal in";
    card.innerHTML=
      "<span class='cert-type'>"+c.type+"</span>"+
      "<h3>"+c.title+"</h3>"+
      "<p class='cert-org'>"+c.org+"</p>"+
      "<p class='cert-meta'>"+c.meta+"</p>"+
      "<div class='cert-actions'>"+
        "<button type='button' class='cert-btn' data-cert-preview='"+c.id+"'>Preview</button>"+
        "<a class='cert-btn' href='"+c.file+"' target='_blank' rel='noopener noreferrer'>"+(isImg?"View Image ↗":"View PDF ↗")+"</a>"+
        "<a class='cert-btn ghost' href='"+c.file+"' download>Download ↓</a>"+
      "</div>";
    card.querySelector("[data-cert-preview]").addEventListener("click",function(){openCertPreview(c);});
    certGridEl.appendChild(card);
  });
}
renderCertificates();

/* ---- cv modal ---- */
function openCvModal(shouldPrint){
  $("#modalTag").textContent="CURRICULUM VITAE · MULTIMEDIA UNDERGRADUATE & CREATIVE CONTENT DEVELOPER";
  $("#modalTitle").textContent="Savini Nisansala";
  $("#modalLogline").textContent="No.260/A, Marekale, Parakaduwa, Eheliyagoda · 077 0624419 · savininisansala0521@gmail.com";
  $("#modalBeats").innerHTML=[
    ["EXPERIENCE","Government Film Unit (GFU), Sri Lanka — Trainee – Video Production & Post-Production (January 2025 – March 2025, 3 Months). Editing & Post-production, Digital Asset Management, Studio, Camera & Sound Workflows."],
    ["LEADERSHIP","Vividra Media Club – UoVT — Secretary. Leadership, Event Coordination, Content Development, and Media Communication."],
    ["DEGREE","Bachelor of Technology in Multimedia & Web Technology · University of Vocational Technology (UoVT), Rathmalana (Undergraduate · Present)."],
    ["DIPLOMA","Diploma in Information Technology · IMBS Green Campus (GPA 3.86 – Merit Pass)."],
    ["CERTIFICATES","AWS Academy Graduate – Cloud Foundations · AWS Academy Graduate – Cloud Architecting · Letter of Appreciation – iCREATVE 2026 (UoVT) · GFU Service Letter."],
    ["SKILLS & TOOLS","Creative: Creative Writing, Scriptwriting, Storytelling, Content Development, Social Media Content Writing · Multimedia: Videography, Video Editing, Photography, Graphic Design, Visual Storytelling · Tools: Adobe Premiere Pro, DaVinci Resolve, CapCut, Adobe Photoshop, Canva, Krita, Figma."]
  ].map(function(b){return "<li><b>"+b[0]+"</b>"+b[1]+"</li>";}).join("");
  $("#modalExcerpt").style.display="block";
  $("#modalExcerpt").innerHTML=
    "<p class='scene'>ONLINE PROFILE &amp; REFERENCES</p>"+
    "<p><strong>LinkedIn:</strong> <a href='https://www.linkedin.com/in/savini-nisansala-938ba839b' target='_blank' rel='noopener noreferrer'>linkedin.com/in/savini-nisansala-938ba839b</a></p>"+
    "<p><strong>Asanka Pathirana</strong> — Senior Lecturer Gr.I, Dept. of Software Technology (UoVT)<br>pathirana@uovt.ac.lk · 071 641 6416</p>"+
    "<p><strong>Ms. S.G. Nambuwasam</strong> — HOD / Teaching Assistant, Dept. of Multimedia (UoVT)<br>surini.nambuwasam@uovt.ac.lk · 0112630700</p>";
  $("#modalMeta").innerHTML="<span>Sinhala · English</span><span>Eheliyagoda, Sri Lanka</span><b>savininisansala0521@gmail.com</b>";
  overlay.classList.add("open");
  $("#modalClose").focus();
  if(shouldPrint){setTimeout(function(){window.print();},250);}
}
$$("[data-cv-action]").forEach(function(btn){
  btn.addEventListener("click",function(){
    openCvModal(btn.getAttribute("data-cv-action")==="download");
  });
});
