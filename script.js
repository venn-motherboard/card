// ✏️ Edit your card here
const TO = "Friend";
const MESSAGE = "Happy New Year! May 2027 bring you good health, big wins, and lots of happy moments.";
const FROM = "From: Alexa";

const saved = new URLSearchParams(location.hash.slice(1));
toIn.value = saved.get("to") ?? TO;
msgIn.value = saved.get("msg") ?? MESSAGE;
fromIn.value = saved.get("from") ?? FROM;
if(TUNES[saved.get("tune")]) tune.value = saved.get("tune");
function write(){
  hi.textContent = "Dear " + toIn.value + ",";
  msg.textContent = msgIn.value;
  from.textContent = fromIn.value;
}
toIn.oninput = msgIn.oninput = fromIn.oninput = write;
write();

const ctx = c.getContext("2d");
// 🎵 Edit the notes (frequencies in Hz), wave shape and speed (seconds per note)
const TUNES = {
  chime:    { wave:"triangle", speed:.14, notes:[523,659,784,1047,784,1047] },
  birthday: { wave:"sine",     speed:.28, notes:[784,880,1047,988,880,784,1047] },
  arcade:   { wave:"square",   speed:.09, notes:[330,392,659,523,587,784] }
};
let bits = [], audio, raf, myFile, playing;
file.onchange = async ()=>{
  try{
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    myFile = await audio.decodeAudioData(await file.files[0].arrayBuffer());
    tune.value = "file";
  }catch(e){ alertText.textContent = "That file couldn’t be played. Try an MP3 or WAV."; }
};
const alertText = document.createElement("span");
sound.append(alertText);

function playSound(){
  try{
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    if(playing){ try{ playing.stop(); }catch(e){} }
    const level = +vol.value;
    if(tune.value === "file" && myFile){
      playing = audio.createBufferSource(); playing.buffer = myFile;
      const g = audio.createGain(); g.gain.value = level;
      playing.connect(g).connect(audio.destination); playing.start();
      return;
    }
    const set = TUNES[tune.value] || TUNES.chime;
    set.notes.forEach((f,i)=>{
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i*set.speed;
      o.type = set.wave; o.frequency.value = f;
      g.gain.setValueAtTime(Math.max(level*.5,.001),t);
      g.gain.exponentialRampToValueAtTime(.001,t+.6);
      o.connect(g).connect(audio.destination);
      o.start(t); o.stop(t+.6);
    });
  }catch(e){}
}

function confetti(){
  c.width = innerWidth; c.height = innerHeight;
  const colors = ["#ff5d73","#ff8fab","#ff2e63","#ffc2d1","#ffd35a"];
  bits = Array.from({length:180},()=>({
    x:c.width/2, y:c.height/2,
    vx:(Math.random()-.5)*16, vy:-Math.random()*16-2,
    r:Math.random()*6.3, s:6+Math.random()*7,
    color:colors[Math.random()*colors.length|0]
  }));
  cancelAnimationFrame(raf); draw();
}

function draw(){
  ctx.clearRect(0,0,c.width,c.height);
  bits.forEach(p=>{
    p.vy += .35; p.vx *= .99; p.vy *= .98;
    p.x += p.vx; p.y += p.vy; p.r += .15;
    ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.r);
    ctx.fillStyle = p.color;
    const s = p.s;
    ctx.beginPath(); ctx.moveTo(0,s);
    ctx.bezierCurveTo(-s*1.6,-s*.1,-s*.7,-s*1.3,0,-s*.4);
    ctx.bezierCurveTo(s*.7,-s*1.3,s*1.6,-s*.1,0,s);
    ctx.fill();
    ctx.restore();
  });
  bits = bits.filter(p=>p.y < c.height+20);
  if(bits.length) raf = requestAnimationFrame(draw);
}

function setOpen(open){
  card.classList.toggle("open",open);
  inside.inert = !open;
  cover.inert = !open ? false : true;
  document.getElementById("close").style.visibility = open ? "visible" : "hidden";
}
cover.onclick = ()=>{ setOpen(true); playSound(); confetti(); };
document.getElementById("close").onclick = ()=>{ setOpen(false); if(playing){ try{ playing.stop(); }catch(e){} } };

// Copy a link that carries your words
const copy = document.createElement("button");
const link = document.createElement("input");
copy.textContent = "Copy link with my words";
copy.style.font = "inherit";
link.readOnly = true;
link.hidden = true;
link.setAttribute("aria-label", "Your card link");
sound.append(copy, link);
copy.onclick = async ()=>{
  const words = new URLSearchParams({to:toIn.value, msg:msgIn.value, from:fromIn.value, tune:tune.value});
  history.replaceState(null, "", "#" + words);
  link.value = location.href;
  try{
    await navigator.clipboard.writeText(location.href);
    copy.textContent = "Link copied";
  }catch(e){
    link.hidden = false; link.select();
    copy.textContent = "Copy the link in the box";
  }
};// Show the words saved in the link
const shared = new URLSearchParams(location.hash.slice(1));
if (shared.has("to")) toIn.value = shared.get("to");
if (shared.has("msg")) msgIn.value = shared.get("msg");
if (shared.has("from")) fromIn.value = shared.get("from");
if (TUNES[shared.get("tune")]) tune.value = shared.get("tune");
write();

// Copy a link that carries your words
const copyBtn = document.createElement("button");
copyBtn.textContent = "Copy link with my words";
sound.append(copyBtn);
copyBtn.onclick = async () => {
  const words = new URLSearchParams({
    to: toIn.value, msg: msgIn.value,
    from: fromIn.value, tune: tune.value
  });
  history.replaceState(null, "", "#" + words);
  try {
    await navigator.clipboard.writeText(location.href);
    copyBtn.textContent = "Link copied";
  } catch (e) {
    prompt("Copy this link:", location.href);
  }
};
