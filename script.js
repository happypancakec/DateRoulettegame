// Date Roulette • Paste this entire file into script.js.
// Each row is [story key, question, example].
const questions = [
  ["player", "What should your date call you?", "Chloe"],
  ["worstFood", "Least favorite food", "black licorice"],
  ["food", "Favorite food", "soup dumplings"],
  ["hobby", "Favorite hobby", "drawing comics"],
  ["worstHobby", "Least favorite hobby", "running marathons"],
  ["red", "What are your red flags in a date?", "being rude to waiters"],
  ["green", "What are your green flags in a date?", "remembering the little things"],
  ["beige", "What are your beige flags in a date?", "naming every houseplant Steve"],
  ["on", "Biggest turn-ons", "rolled-up sleeves, a good laugh"],
  ["off", "Biggest turn-offs", "loud chewing"]
];
// The game rolls these once per date.
// Story location -> exact filename and backup sky color.
const backgrounds = {
  "a bar": ["bar.jpg", "#57244f"],
  "an abandoned parking lot": ["Abandonedparkinglot.jpeg", "#26324a"],
  "a fancy restaurant": ["fancyresturant.png", "#883145"],
  "a flower garden": ["flowergarden.jpg", "#69ae98"],
  "a gas station": ["gasstation.jpg", "#396594"],
  "the pits of hell": ["pitsofhell.png", "#980b09"],
  "the Pentagon": ["thepentagon.jpg", "#435471"]
};
const lists = {
  place: Object.keys(backgrounds),
  look: ["suspiciously elegant", "visibly nervous", "unreasonably tall", "oddly familiar", "immaculately dressed"],
  comparison: ["a shrimp about to defend its thesis", "a divorced dad waiting for his turn at karaoke", "a haunted doll pretending it hasn’t moved", "a pigeon trying to look busy", "a wedding cake in a wind tunnel"],
  gift: ["a tiny silver spoon", "a single ravioli in a ring box", "a laminated four-leaf clover", "a key to a storage unit in Ohio"],
  witness: ["a goose in a little vest", "the entire local chess club", "a man carrying a full-length mirror", "a magician you vaguely recognize"]
};
// Change to 0 to disable no-shows, or 1 to test one every time.
const standUpChance = 0.10;
const music = new Audio();
music.loop = true;
music.volume = 0.32;
let track = "";
let muted = false;
// One voice clip per spoken line. Keep the background track running underneath.
const voices = {
  "wheezy.png": "wheezysnort.mp3",
  "truck.png": "truck.mp3",
  "horse.png": "horseneigh.mp3",
  "alphabrad.png": "bradtalking.mp3"
};
const themes = {
  "alphabrad.png": "bradtheme.mp3",
  "frenchperson.png": "frenchmusic.mp3"
};
const voiceFolders = new Map();
let voice = null;
function stopVoice() {
  if (!voice) return;
  voice.onerror = null;
  voice.pause();
  voice = null;
  updateMusicButton();
}
function speak(character) {
  stopVoice();
  const file = voices[character.file];
  if (muted || !file) return;
  const clip = new Audio();
  voice = clip;
  clip.volume = 0.75;
  const folders = [...new Set([voiceFolders.get(file), "assets/audio/", "audio/"].filter(Boolean))];
  function tryClip() {
    if (voice !== clip || muted) return;
    const folder = folders.shift();
    if (!folder) {
      console.warn("Could not load voice clip: " + file);
      stopVoice();
      return;
    }
    clip.src = folder + file;
    clip.onplaying = () => {
      if (voice === clip) voiceFolders.set(file, folder);
    };
    clip.play().catch(error => {
      if (voice === clip && error.name === "NotAllowedError") stopVoice();
    });
  }
  clip.onerror = tryClip;
  clip.onended = () => { if (voice === clip) stopVoice(); };
  tryClip();
  updateMusicButton();
}
const musicButton = document.createElement("button");
musicButton.type = "button";
musicButton.id = "musicToggle";
document.body.append(musicButton);
function updateMusicButton() {
  musicButton.hidden = !track && !voice && !muted;
  musicButton.textContent = muted || (music.paused && !voice) ? "♫ Play music" : "♫ Mute";
}
function playMusic() {
  if (!track || muted || !music.paused) return;
  music.play().then(updateMusicButton).catch(updateMusicButton);
}
function setTrack(file) {
  if (file === track) return;
  music.pause();
  track = file;
  music.onerror = null;
  if (file) {
    const folders = ["assets/audio/", "audio/"];
    function tryFile() {
      if (file !== track) return;
      if (!folders.length) {
        console.warn("Check the audio folder for " + file);
        setTrack("");
        return;
      }
      music.src = folders.shift() + file;
      playMusic();
    }
    music.onerror = tryFile;
    tryFile();
  } else {
    music.removeAttribute("src");
    music.load();
  }
  updateMusicButton();
}
musicButton.onclick = () => {
  muted = !muted && (!music.paused || !!voice);
  if (muted) { music.pause(); stopVoice(); }
  else playMusic();
  updateMusicButton();
};
// Retry if the browser waited for a user gesture before allowing sound.
for (const event of ["click", "keydown"]) {
  document.addEventListener(event, e => {
    if (e.target !== musicButton) playMusic();
  }, true);
}
setTrack("maintheme.mp3");
const game = document.getElementById("game");
const textBox = document.getElementById("dateText");
const button = document.getElementById("dateButton");
const form = document.createElement("form");
const edit = document.createElement("button");
const progress = document.createElement("div");
const style = document.createElement("style");
style.textContent = `
  #game.playing::before { display:none !important }
  #game [hidden] { display:none !important }
  #game.playing { padding:30px 24px }
  #game form { text-align:left; margin:0 auto 20px; max-width:400px }
  #game label { display:block; font:bold 16px/1.4 system-ui; margin-top:14px }
  #game input { width:100%; padding:11px; color:#66213c; background:white;
    border:2px solid #ed9db7; border-radius:13px; font:16px system-ui; margin-top:5px }
  #game input:focus { outline:2px solid #ae204e; outline-offset:2px }
  #game small { display:block; font:14px/1.5 system-ui; color:#783d59 }
  #game.playing #dateText { white-space:pre-line; overflow-wrap:anywhere; font-size:21px; line-height:1.45 }
  #game .answer { color:#b51d55; background:#ffe4ed }
  #game .roll { color:#754191 }
  #game .step { font:bold 14px system-ui; color:#a72952; margin-bottom:14px }
  #game .edit { display:block; margin:20px auto 0; border:none; background:none;
    font:bold 16px system-ui; color:#98214b; cursor:pointer; text-decoration:underline }
`;
document.head.append(style);
form.id = "matchForm";
form.hidden = true;
const hint = document.createElement("small");
hint.textContent = "Short phrases or lists work best. A beige flag is an odd little habit you neither love nor hate. Your answers stay on this page.";
form.append(hint);
// Add more options to these lists whenever you like.
const answerPools = {
  player: ["Peaches", "Jules", "Dolly", "Max", "Pip", "Raven", "Kit", "Biscuit", "Mothball", "Count Snackula"],
  food: ["soup dumplings", "garlic bread", "pickle pizza", "strawberry shortcake", "cold ravioli", "disco fries", "black licorice", "gas station sushi", "buttered noodles", "birthday cake"],
  hobby: ["ghost hunting", "drawing comics", "competitive napping", "birdwatching", "karaoke", "playing guitar", "making tiny furniture", "speed dating", "collecting haunted dolls", "interpretive dance"],
  red: ["being rude to waiters", "calling every ex crazy", "filming our date for a podcast", "asking for my Wi-Fi password before my name", "clapping when the microwave stops"],
  green: ["remembering my order", "making me a playlist", "bringing snacks", "being kind to animals", "laughing at my worst jokes", "asking follow-up questions"],
  beige: ["naming every plant Steve", "rating public benches", "saluting the moon", "eating cereal with a fork", "waving back at security cameras", "carrying emergency parmesan"],
  on: ["a crooked smile", "rolled-up sleeves", "terrible puns", "a good singing voice", "dramatic eyeliner", "ridiculous levels of confidence"],
  off: ["loud chewing", "baby talk", "too much cologne", "spoiling movie endings", "talking through the entire movie", "calling me bro mid-kiss"]
};
answerPools.worstFood = answerPools.food;
answerPools.worstHobby = answerPools.hobby;
const quizFields = {};
const randomize = node("button", form, "🎲 Randomize answers");
randomize.id = "randomizeAnswers";
const rollStatus = node("small",form);
rollStatus.setAttribute("role","status");
style.textContent += `
  #game #randomizeAnswers {display:block;width:100%;margin:15px auto 10px;
    padding:12px 8px;font:bold 17px system-ui;border:2px solid #ac2452;
    color:#8b1542;background:#ffe1ec;border-radius:24px;box-shadow:0 3px #ae3657;cursor:pointer}
  #game #randomizeAnswers:hover {background:#ffcedf}
`;
randomize.onclick = () => {
  for (const [key] of questions) {
    const opposite = key === "food" ? quizFields.worstFood.value :
      key === "worstHobby" ? quizFields.hobby.value : "";
    const pool = answerPools[key].filter(word => word !== opposite && word !== quizFields[key].value);
    quizFields[key].value = pool[Math.floor(Math.random() * pool.length)];
  }
  rollStatus.textContent = "All ten answers filled! Edit any of them or roll again.";
};

for (const [key, question, example] of questions) {
  const label = document.createElement("label");
  label.textContent = question;
  const input = document.createElement("input");
  input.name = key;
  quizFields[key] = input;
  input.placeholder = "e.g. " + example;
  input.required = true;
  input.pattern = ".*\\S.*";
  input.title = "Please enter more than spaces.";
  label.append(input);
  form.append(label);
}
// Optional portrait. Only the date counts, choices and achievements go into the diary.
function node(tag, parent, label) {
  const el = document.createElement(tag);
  if (label) el.textContent = label;
  if (tag === "button") el.type = "button";
  parent.append(el);
  return el;
}
const photoBox = node("fieldset",form);
photoBox.className = "photoBox";
node("legend",photoBox,"Your wedding portrait ♡ Optional");
node("small",photoBox,"Choose a picture or take a selfie. It stays on this page and clears when you refresh.");
const preview = node("img",photoBox);
preview.alt = "Your selected portrait";
preview.hidden = true;
const video = node("video",photoBox);
video.muted = true;
video.playsInline = true;
video.hidden = true;
const choose = node("button",photoBox,"Choose photo");
const camera = node("button",photoBox,"Take a photo");
const snap = node("button",photoBox,"Capture");
const cancel = node("button",photoBox,"Cancel");
const clearPhoto = node("button",photoBox,"Remove photo");
snap.hidden = cancel.hidden = clearPhoto.hidden = true;
const notice = node("small",photoBox);
notice.setAttribute("role","status");
const picker = node("input",photoBox);
picker.type = "file";
picker.accept = "image/*";
picker.hidden = true;
const nativeCamera = node("input",photoBox);
nativeCamera.type = "file";
nativeCamera.accept = "image/*";
nativeCamera.setAttribute("capture","user");
nativeCamera.hidden = true;
let photoURL = "", cameraID = 0, photoID = 0;
function stopCamera() {
  cameraID++;
  video.srcObject?.getTracks().forEach(t => t.stop());
  video.srcObject = null;
  video.hidden = snap.hidden = cancel.hidden = true;
  camera.hidden = false;
  preview.hidden = !photoURL;
}
function removePhoto() {
  photoID++;
  stopCamera();
  if (photoURL) URL.revokeObjectURL(photoURL);
  photoURL = "";
  preview.removeAttribute("src");
  preview.hidden = clearPhoto.hidden = true;
  notice.textContent = "";
}
function loadPhoto(file) {
  if (!file) return;
  const id = ++photoID;
  const url = URL.createObjectURL(file);
  const check = new Image();
  check.onload = () => {
    if (id !== photoID) { URL.revokeObjectURL(url); return; }
    if (photoURL) URL.revokeObjectURL(photoURL);
    photoURL = url;
    preview.src = url;
    preview.hidden = clearPhoto.hidden = false;
    notice.textContent = "Portrait ready ♥";
  };
  check.onerror = () => {
    URL.revokeObjectURL(url);
    if (id === photoID) notice.textContent = "Couldn’t open that photo. Try a JPG or PNG.";
  };
  check.src = url;
}
for (const input of [picker,nativeCamera]) input.onchange = () => {
  loadPhoto(input.files[0]);
  input.value = "";
};
choose.onclick = () => { stopCamera(); picker.click(); };
clearPhoto.onclick = removePhoto;
cancel.onclick = () => { stopCamera(); notice.textContent = ""; };
camera.onclick = async () => {
  if (!navigator.mediaDevices?.getUserMedia) { nativeCamera.click(); return; }
  const id = ++cameraID;
  camera.hidden = true;
  cancel.hidden = false;
  notice.textContent = "Waiting for camera permission…";
  try {
    const stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:"user"},audio:false});
    if (id !== cameraID) { stream.getTracks().forEach(t => t.stop()); return; }
    video.srcObject = stream;
    preview.hidden = true;
    video.hidden = false;
    await video.play();
    if (id === cameraID) {
      snap.hidden = false;
      notice.textContent = "Ready when you are!";
    }
  } catch {
    if (id === cameraID) {
      stopCamera();
      notice.textContent = "Camera unavailable. Allow camera access or choose a photo from your device.";
    }
  }
};
snap.onclick = () => {
  if (!video.videoWidth) return;
  const canvas = document.createElement("canvas");
  const scale = Math.min(1,1280 / Math.max(video.videoWidth,video.videoHeight));
  canvas.width = Math.round(video.videoWidth * scale);
  canvas.height = Math.round(video.videoHeight * scale);
  canvas.getContext("2d").drawImage(video,0,0,canvas.width,canvas.height);
  stopCamera();
  const id = ++photoID;
  canvas.toBlob(blob => {
    if (id !== photoID) return;
    if (blob) loadPhoto(blob);
    else notice.textContent = "Please try again or choose an existing picture.";
  },"image/jpeg",0.92);
};
window.addEventListener("pagehide",stopCamera);
document.addEventListener("visibilitychange",() => {
  if (document.hidden && (video.srcObject || !cancel.hidden)) cancel.onclick();
});
style.textContent += `
 #game .photoBox {border:2px dashed #e59aba;border-radius:18px;margin:20px 0 8px;min-width:0;padding:12px;text-align:center}
 #game .photoBox legend {font:bold 17px Georgia;color:#a41b50}
 #game .photoBox button {width:auto;margin:8px 3px 5px;font:600 14px system-ui;padding:9px 12px;box-shadow:none}
 #game .photoBox img,#game .photoBox video {display:block;width:100%;max-height:210px;object-fit:contain;margin:9px auto;border-radius:15px}
`;

edit.textContent = "Change my answers";
edit.className = "edit";
edit.hidden = true;
edit.type = "button";
progress.className = "step";
progress.hidden = true;
textBox.setAttribute("aria-live", "polite");
textBox.tabIndex = -1;
textBox.before(progress);
button.before(form);
button.after(edit);
button.type = "button";
let answers = {};
let rolled = {};
let page = 0;
// Two independent coin flips. Change 0.5 to 0.7 for a 70% chance of a favorite.
const favoriteChance = 0.5;
function showQuestions() {
  resetExtras(); listPartners(); album.hidden = false; renderBook();
  setTrack("maintheme.mp3");
  textBox.removeAttribute("aria-label");
  replies.hidden = true; button.hidden = false;
  game.classList.remove("vn"); stage.hidden = true;
  game.classList.add("playing");
  form.hidden = false;
  progress.hidden = edit.hidden = true;
  textBox.textContent = "A little about you ♡";
  button.textContent = "Meet my date!";
  button.type = "submit";
  button.setAttribute("form", form.id);
  button.onclick = null;
  form.querySelector("input").focus();
}
// Portrait, fallback, introduction, picnic success, picnic disaster, confession, goodbye.
const cast = [
  ["Alpha Brad","alphabrad.png","💪",
   "Yooo, {player}! Bring it in, bro. Oh, dude, my bad. I went for the chest bump and you were clearly going for a hug.",
   "LET’S GO! Knew I had your order locked in. Put me on the boyfriend depth chart, coach.",
   "Brooo, I read the wrong column. That’s on me. Zero excuses. I’m benching myself for the appetizer.",
   "Real talk? I made the guys run practice dates with me. Our tight end wore a wig. Dude asked some tough questions.",
   "Same time tomorrow, champ?"],
  ["The Angel","biblicalangel.png","👁️",
   "BE NOT AFRAID, {player}. Sorry. Indoor voice. Is this a good volume for all of my mouths?",
   "I saw it in a vision. Also, you wrote it down.",
   "I have six hundred eyes and somehow skipped the word ‘least.’",
   "I can see every possible future. In most of them I spend tonight wondering if you got home okay.",
   "May I have your number? Divine omniscience does have a privacy policy."],
  ["Camille","frenchperson.png","🥐",
   "Ah, {player}! Bonsoir. I am Camille. I would kiss you on both cheeks, but first I must know… which is your good side?",
   "Voilà! You see? I remembered. Zis is romance, mon cœur. Also, I wrote it on my hand.",
   "Mais non! I said NOT to bring zis. Ah. I see. I said it in French.",
   "Between us, I write ze little poems on ze café receipts. Last week someone kept one. I walked home smiling like an idiot.",
   "Encore un rendez-vous, mon cœur?"],
  ["Horse","horse.png","🐴",
   "{player}? Good. I was worried you’d be a horse person. I need someone who likes me for my work.",
   "I carried it all the way here without taking a bite. Please tell my dentist.",
   "I thought that column said ‘feed to horse.’ Hand it over.",
   "I illustrate children’s books. The publishers keep asking who holds the pencil. Nobody asks about the plot.",
   "I drew us on the last page. I left room for a sequel."],
  ["Mr. Booger","mr.booger 2.png","🤧",
   "{player}! Mr. Booger. Please, call me Mister. Booger was my father.",
   "I kept the receipt. I thought we could put it in our scrapbook.",
   "This is going to be a very short scrapbook.",
   "I save little things from important days. Movie tickets. Notes. That wrapper you just put down. May I?",
   "Would you mind writing today’s date on this napkin? I’ve got a page picked out."],
  ["Murray the Moth","Murraythemoth.png","🦋",
   "{player}? Hi, I’m Murray. If you see me looking over your shoulder, it’s the exit sign. We have history.",
   "I remembered! I wrote it on my wing so I couldn’t lose it.",
   "Oh. I read the wrong wing.",
   "I switched to candlelight for dates. It’s a little dangerous, but so is opening up to someone.",
   "That streetlamp just came on and I’m still looking at you. This is new."],
  ["Truck","truck.png","🛻",
   "Hey, {player}. I’m Truck. You can sit up front. I moved all my feelings into the bed.",
   "Kept it level the whole way. Took three roundabouts at walking speed.",
   "I’d like to reverse out of this conversation. You’ll hear a beep.",
   "Sometimes I take the scenic route because the GPS lady says ‘continue’ and I really need to hear that.",
   "Want a lift? We can take the long way."],
  ["Wheezy","wheezy.png","🐶",
   "Brrruff! Oh, hi, {player}. Sorry, I thought you were the waiter. I’m Wheezy. You can sit by me if you’re warm.",
   "I remembered your favorite! Go on, have the first bite. …Wow. Okay. That was a big first bite.",
   "You hate it? Oh, baby, that’s awful. Just slide the plate over here. I’ll make sure it never bothers you again.",
   "I saved you half my biscuit. I had to nap on top of it so I wouldn’t eat it. That’s kind of a big deal for me.",
   "Wanna stay for one more snack?"],
  ["Edward Cullen","edward.webp","🧛",
   "{player}? I’m Edward. I was going to say something charming, but I can hear everyone here rehearsing it for me.",
   "I remembered your favorite. I did have to ask my sister what a normal portion looks like.",
   "In my defense, I haven’t packed a human lunch since 1918.",
   "I can hear every thought in this place except yours. Someone over there has been counting backward from a thousand. I’m starting to take it personally.",
   "Would you like to hear something I wrote for you on the piano? It’s only four minutes. I cut the other forty."],
].map(([name,file,icon,hello,good,bad,secret,bye]) =>
  ({name,file,icon,hello,good,bad,secret,bye}));
const stage = document.createElement("div");
const locationTag = document.createElement("span");
const fallback = document.createElement("div");
const portrait = document.getElementById("character");
stage.className = "stage";
stage.hidden = true;
portrait.before(stage);
// Animate a separate layer so the portrait can keep its own zoom.
const actor = document.createElement("div");
actor.style.cssText = "position:absolute; inset:0; display:grid; place-items:center; transform-origin:50% 95%;";
actor.append(fallback, portrait);
stage.append(actor, locationTag);
const panel = document.createElement("div");
panel.className = "scriptPanel";
game.append(panel);
panel.append(document.getElementById("dialogue"), form, button, edit);
let entrance = null;
let readyToEnter = false;
function enterStage() {
  if (!readyToEnter || switching) return;
  readyToEnter = false;
  actor.style.visibility = "visible";
  if (page !== 0 || !actor.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // Four strides from the left. Truck rolls in and brakes instead.
  const truck = person.file === "truck.png";
  const frames = [];
  for (let i = 0; i <= 8; i++) {
    const x = [-100,-85,-70,-55,-40,-26,-13,-4,0][i];
    const lift = truck || i % 2 === 0 ? 0 : (i === 7 ? -4 : -9);
    const lean = truck ? 0 : [0,-2,0,2,0,-2,0,1,0][i];
    frames.push({transform: "translate(" + x + "%," + lift + "px) rotate(" + lean + "deg)"});
  }
  entrance = actor.animate(frames, {duration: truck ? 950 : 1250, easing:"linear"});
}
function portraitReady() {
  readyToEnter = true;
  enterStage();
}
style.textContent += `
  #musicToggle { position:fixed; top:12px; right:12px; z-index:30; padding:8px 13px;
    color:white; background:#591338ee; border:1px solid #ffcada; border-radius:24px;
    cursor:pointer; font:600 14px system-ui; }
  #musicToggle[hidden] { display:none }
  #game.vn .stage > span { max-width:calc(100% - 150px); }
  #game.vn .celestial { isolation:isolate; }
  #game.vn .celestial::before {
    content:""; position:absolute; z-index:-1; inset:0; pointer-events:none;
    background:radial-gradient(ellipse closest-side, #fffde8 0%,#ffec89aa 48%,transparent 100%),
      repeating-conic-gradient(from 4deg, #fff4ad88 0deg, transparent 5deg 12deg);
    mask-image:radial-gradient(ellipse 49% 64%, black 18%, transparent 98%);
    animation:divineLight 3.6s ease-in-out infinite alternate;
  }
  #game.vn .celestial #character {
    filter:drop-shadow(0 0 6px white) drop-shadow(0 0 19px #ffda49);
  }
  @keyframes divineLight { from {opacity:.72;scale:.95} to {opacity:1;scale:1.08} }
  @media(prefers-reduced-motion:reduce) { #game.vn .celestial::before {animation:none} }
  body:has(#game.vn) { padding:0; background:#35213b; }
  body:has(#game.vn) h1 { display:none }
  #game.playing.vn { width:100%; max-width:none; min-height:100svh; min-height:100dvh; overflow:clip; padding:0 0 3svh;
    border:none; outline:none; box-shadow:none; border-radius:0; display:flex;
    flex-direction:column; align-items:center; background:transparent; isolation:isolate; }
  #game.vn::after { content:""; position:fixed; inset:0; z-index:-1; pointer-events:none;
    background:linear-gradient(#30143624, transparent 48%, #24132980),
      var(--scene) center center / cover no-repeat; }
  #game.vn .stage { width:100%; display:grid; position:relative; overflow:visible;
    flex:1 0 46svh; min-height:190px; }
  #game .stage[hidden] {display:none !important}
  #game.vn .scriptPanel { position:relative; width:min(94%,1020px); padding-bottom:16px;
    background:#fff8f3f5; border:2px solid #ffb6cb; border-radius:24px;
    box-shadow:0 10px 35px #310b3055; }
  #game.vn .scriptPanel #dialogue { border:0; }
  #game.vn .stage > div { animation:breathe 4.5s ease-in-out infinite; }
  @keyframes breathe {
    0%,100% { rotate:-0.85deg; translate:-3px 0 }
    50% { rotate:0.85deg; translate:3px 4px }
  }
  @media(prefers-reduced-motion:reduce) { #game.vn .stage > div {animation:none} }
  #game.vn #dateText { cursor:pointer; }
  .stage > span { position:absolute; left:12px; top:12px; color:white; background:#371c40d9;
    padding:6px 13px; font:600 14px system-ui; border-radius:20px; }
  .stage > div { font-size:min(22svh,32vw); }
  #game.vn #character[hidden] {display:none !important} #game.vn #character { position:absolute; inset:auto 5% 0; margin:0; width:90%; height:95%;
    object-fit:contain; object-position:center bottom; filter:drop-shadow(0 5px 10px #44234244); }
  #game.vn #dialogue { position:relative; text-align:left; padding:32px 6% 12px;
    border-top:4px solid #ef83aa; }
  #game.vn .step { position:absolute; left:5%; top:-23px; margin:0;
    padding:9px 24px; background:#a41b50; border:2px solid white; color:white;
    font:bold 17px Georgia; border-radius:22px; box-shadow:0 3px 0 #742045; }
  #game.vn #dateText { margin:0; font:clamp(17px,2.2vw,21px)/1.45 Georgia;
    min-height:4.35em; outline:none; }
  #game.vn #dateButton { display:block; width:min(210px,80%); margin:0 5% 0 auto; padding:10px; }
  #game.vn .edit { margin-top:14px }
`;
// Keep each portrait and its setting together even when replaying quickly.
let sceneRequest = 0;
const foundImages = new Map();
function showBackground(place) {
  const request = ++sceneRequest;
  const [file, sky] = place === "Just married" ? ["wedding.jpg","#ffe3ae"] : backgrounds[place];
  locationTag.textContent = "✦ " + place;
  game.style.setProperty("--scene", "linear-gradient(" + sky + ", #f7a0a5)");
  const paths = ["assets/backgrounds/", "backgrounds/", ""].map(folder => folder + file);
  if (foundImages.has(file)) {
    const cached = foundImages.get(file);
    paths.splice(paths.indexOf(cached), 1);
    paths.unshift(cached);
  }
  const image = new Image();
  function tryNext() {
    if (request !== sceneRequest) return;
    if (!paths.length) {
      console.warn("Missing background for " + place + ". Check assets/backgrounds/" + file);
      return;
    }
    const path = paths.shift();
    image.onload = () => {
      if (request !== sceneRequest) return;
      foundImages.set(file, path);
      game.style.setProperty("--scene", 'url("' + path + '")');
    };
    image.onerror = tryNext;
    image.src = path;
  }
  tryNext();
}
function showPortrait(person, stoodUp) {
  if (entrance) entrance.cancel();
  entrance = null;
  readyToEnter = false;
  actor.style.visibility = "hidden";
  showBackground(rolled.place);
  fallback.textContent = person.icon;
  fallback.hidden = portrait.hidden = true;
  portrait.onload = portrait.onerror = null;
  portrait.removeAttribute("src");
  actor.classList.toggle("celestial", !stoodUp && person.file === "biblicalangel.png");
  if (stoodUp) return;
  portrait.alt = person.name;
  if (!person.file) { fallback.hidden = false; portraitReady(); return; }
  const names = person.file === "edward.webp"
    ? ["edward.webp", "edwardfromtwilight.png"] : [person.file];
  const paths = names.flatMap(name => ["assets/characters/", "characters/", ""]
    .map(folder => folder + encodeURIComponent(name)));
  function load() {
    if (!paths.length) {
      fallback.hidden = false;
      portraitReady();
      console.warn("Missing portrait:", person.file);
      return;
    }
    portrait.src = paths.shift();
  }
  portrait.onload = () => {
    // Bring the tall full-body portrait closer without changing the image file.
    const tall = person.file === "edward.webp" && portrait.naturalHeight > 2 * portrait.naturalWidth;
    portrait.style.transformOrigin = "center top";
    // Tune these numbers to change the framing for individual cutouts.
    const zoom = [1.57,1.17,1.49,0.96,1.34,1.32,1.13,1.36,tall ? 2.55 : 1.4];
    const lift = person.file === "horse.png" ? "translateY(-3%) " : "";
    portrait.style.transform = lift + "scale(" + zoom[cast.indexOf(person)] + ")";
    portrait.hidden = false;
    portraitReady();
  };
  portrait.onerror = load;
  load();
}
// How often a date takes a terrible turn. Set to 1 to try every disaster.
const disasterChance = 2 / 3;
const disasters = {
  "Alpha Brad": [
    "Brad props his phone against the shaker. A live chat appears. Someone named CoachDad74 types ‘DON’T FUMBLE THIS ONE.’",
    "Yo, say what’s up to the boys! They’re calling my plays tonight. Hold up… Bro, WHY would I propose? It’s the first quarter!",
    "Dude, we’re going into overtime."
  ],
  "The Angel": [
    "The sky splits open. A choir begins singing your most embarrassing search history in perfect harmony.",
    "Oh no. I meant to share a single photo. I’ve shared my entire heaven.",
    "Good news. I found the mute button. Bad news. They’ve learned the chorus."
  ],
  "Camille": [
    "Camille opens a pocket notebook. Beside your name he’s drawn two and a half stars. The bread has four.",
    "Chéri, you asked what I do for work. You cannot rush ze mystery! I was saving my job for ze third act.",
    "Ah, quel désastre!"
  ],
  "Horse": [
    "Horse asks you to hold a ribbon. A dozen judges emerge with clipboards.",
    "I entered you in the human show. Chin up. Let them see your teeth.",
    "Third place! Honestly, I think they were biased toward the guy who could do a cartwheel."
  ],
  "Mr. Booger": [
    "He hands you a scrapbook labeled OUR FIRST DATE. The photos inside are from yesterday.",
    "I do a dress rehearsal with my mother. Could you scoot left? She sat closer.",
    "Mom says you did great. She’s been under the table the whole time."
  ],
  "Murray the Moth": [
    "Murray sets a tiny candle between you. A second place card reads ‘Desk Lamp.’",
    "I told her I’d moved on. Would you mind holding my hand until she looks over?",
    "She blinked twice. I’m so sorry, {player}. I have to go."
  ],
  "Truck": [
    "Truck’s passenger door swings open. A stranger gets in and asks whether you’re also going to the airport.",
    "I left the rideshare app on. It’s surge pricing, {player}. We’d be idiots to say no.",
    "You can stay, but the next passenger paid for a quiet ride."
  ],
  "Wheezy": [
    "A second dinner arrives. Then a third. On the order slip, someone has checked ‘birthday girl’ with a muddy paw.",
    "Shhh. They sing, I look adorable, we get free cake. If they ask, I’m turning four again. Put the little hat on me.",
    "Aroooo! That’s my birthday song."
  ],
  "Edward Cullen": [
    "Edward brings out a folding chair, a stopwatch and a thick binder labeled POSSIBLE REPLIES.",
    "I can’t read your mind, {player}. So I made a flowchart. Did you mean ‘okay’ warmly or with a sense of impending loss?",
    "You sighed. Excellent. That takes us to page 416."
  ]
};
// A foreground café table. The surface extends underneath the dialogue box.
const table = document.createElement("aside");
table.className = "cafe";
table.setAttribute("aria-hidden","true");
table.innerHTML = `
  <i class="leg"></i><i class="leg right"></i>
  <svg viewBox="0 0 1000 150" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="walnut" x2="0" y2="1">
        <stop stop-color="#8a4933"/><stop offset=".45" stop-color="#bc7650"/>
        <stop offset="1" stop-color="#754029"/>
      </linearGradient>
      <pattern id="grain" width="360" height="23" patternUnits="userSpaceOnUse">
        <path d="M0 3 Q120 1 190 4 T360 3 M0 10 Q40 13 210 9 T360 10 M0 19 Q160 15 280 19 T360 19"
          fill="none" stroke="#502110" stroke-opacity=".21" stroke-width="1.2"/>
        <path d="M0 6H360 M0 21H360" stroke="#ffd69a" stroke-opacity=".2"/>
      </pattern>
    </defs>
    <path d="M4 114H996V136Q996 146 980 146H20Q4 146 4 136Z" fill="#482319"/>
    <path d="M5 127H995" stroke="#cb8e52" stroke-width="3"/>
    <path d="M119 3H881Q894 3 905 14L993 104Q1003 119 979 119H21Q-3 119 7 104L95 14Q106 3 119 3Z"
      fill="url(#walnut)" stroke="#ebae72" stroke-width="3"/>
    <path d="M118 5H882L990 115H10Z" fill="url(#grain)"/>
    <path d="M73 43H927M41 80H959" stroke="#482319" stroke-opacity=".55" stroke-width="2"/>
    <ellipse cx="500" cy="53" rx="106" ry="29" fill="#37140e66"/>
    <ellipse cx="500" cy="49" rx="102" ry="28" fill="#d6b4a2"/>
    <ellipse cx="500" cy="44" rx="102" ry="28" fill="#fff9ed" stroke="#e7bd79" stroke-width="2"/>
    <ellipse cx="500" cy="44" rx="93" ry="24" fill="none" stroke="#bd8342" stroke-width="2"/>
    <ellipse cx="500" cy="45" rx="71" ry="18" fill="#f1e3d7" stroke="#d4bbaa"/>
    <path d="M363 22l-6 17h20l5-17m-10 0-5 17m0 0-9 32" fill="none" stroke="#ffebc7" stroke-width="4" stroke-linecap="round"/>
    <path d="M631 21q-9 12-3 26h7l6 25h6l-12-51Z" fill="#fff3db"/>
  </svg>
  <i class="candle"></i><i class="candle right"></i>`;
stage.append(table);
const replies = document.createElement("div");
replies.className = "replies";
replies.hidden = true;
button.before(replies);
style.textContent += `
#game.vn .stage { min-height:230px; }
#game.vn #character { object-position:center top; inset:3% 2% auto; width:96%;height:97% }
#game.vn .cafe { position:absolute; bottom:0; left:50%; transform:translateX(-50%);
 width:min(98%,1440px);height:clamp(50px,10%,106px);pointer-events:none; }
.cafe svg { position:absolute;left:0;top:0;width:100%;height:155%;filter:drop-shadow(0 8px 8px #17090855) }
.cafe .leg { position:absolute;top:135%;height:115vh;width:5%;left:5%;
 background:linear-gradient(90deg,#31160e,#81442a 35%,#522719 65%,#301612); }
.cafe .leg.right {left:auto;right:5%}
.candle { position:absolute; left:23%; bottom:26%; width:clamp(10px,1.3vw,19px); height:76%;
 background:linear-gradient(90deg,#d68d74,#fff6d8 45%,#ffcfa2); border-radius:35% 35% 20% 20% / 8%;
 box-shadow:0 4px 0 3px #a75832,0 8px 10px #56251966; }
.candle.right { left:auto;right:23% }
.candle::after {content:"";position:absolute;bottom:-8px;left:-90%;width:280%;height:9px;border-radius:50%;
 background:linear-gradient(#fff0ae,#bc7036 60%,#643122);box-shadow:0 3px 4px #48201080}
.candle::before {content:""; position:absolute; bottom:100%;left:25%;width:50%;height:38%;
 background:#fffad1; border-radius:90% 10% 70% 30%;transform:rotate(-12deg);
 box-shadow:0 0 8px #ffb128,0 0 24px 8px #ffcb3fa6 }
#game.vn .scriptPanel { z-index:1 }
#game.vn .replies {display:flex; gap:10px; margin:0 5%;flex-wrap:wrap}
#game.vn .replies button { flex:1 1 190px; width:auto; border-radius:15px; border:2px solid #ab2856;
 padding:12px 15px; font:600 16px/1.35 system-ui; background:#fff3f6; color:#84163d;
 cursor:pointer; box-shadow:0 3px #ae3657; overflow-wrap:anywhere }
#game.vn .replies button:is(:hover,:focus-visible) {background:#ac1b50; color:white}
#game.vn .replies[hidden],#game.vn #dateButton[hidden] {display:none!important}
#game.vn .step {max-width:90%;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
@media(max-width:600px){#game.vn .candle{left:20%} #game.vn .candle.right{left:auto;right:20%}
#game.vn .replies button{padding:9px;font-size:15px} #game.vn .stage{flex-basis:42svh}}
`;
// Every reply is [player line, character reaction, chemistry change].
// The second decision depends on whether the date goes wrong.
const routes = {
  "Alpha Brad": {
    intro:"At {place}, Brad is hyping up his reflection in a spoon. You hear him whisper, “Eye contact, big dog. You got this.”",
    hook:"Okay, clutch situation. Ten seconds left, game on the line. You taking the shot or passing it to your boy?",
    start:[
      ["I’m shooting. You better get the rebound.", "DUDE. That’s exactly what I said. We’re already reading each other’s minds. That’s elite chemistry.", 10],
      ["I’m here for the halftime snacks.", "Valid. My mom’s orange slices went undefeated three seasons straight.", 0]],
    plan:"Brad unfolds a playbook. Eleven little arrows point to a heart labeled “{plan}.” He’s drawn sunglasses on one of the arrows.",
    bad:[
      ["Call a timeout. I want to talk to you alone.", "Bet. Phones down, boys. …Dude, my heart’s going nuts. I haven’t even done cardio today.", 15],
      ["CoachDad74, put somebody else in.", "No way. Bro. My dad just sent you a thumbs-up.", -15]],
    good:[
      ["Did you practice asking me out again?", "Yeah. I nailed it in the locker room. You’re way cuter than Trevor, though. I’m low-key rattled.", 15],
      ["Can I get Trevor’s number?", "Dude. He told me this would happen.", -10]],
    invite:"Okay, no huddle. Just me and you. Wanna grab breakfast tomorrow? I’ll make my game-day pancakes.",
    yes:"At 7 a.m. Brad texts you a photo of a heart-shaped pancake. A second message follows. “DO NOT SHOW THE BOYS.”",
    no:"Brad takes the loss with a firm handshake. From the parking lot you hear him yell, “WE LEARN FROM THIS!”"
  },
  "The Angel": {
    intro:"Every time you blink, another chair appears at {place}. The Angel apologetically folds twelve of them away.",
    hook:"I have been asked to perform a small miracle. What would make this evening perfect?",
    start:[
      ["Could we have a little privacy?", "Of course. Everyone in the sky, turn around.", 10],
      ["Make my ex go bald.", "That request is already pending. Twice.", -5]],
    plan:"A stone tablet descends. The eleventh commandment is apparently “Thou shalt try {plan}.”",
    bad:[
      ["Can they at least sing it in Latin?", "Yes! Oh, thank goodness. Only the bartender looks fluent.", 10],
      ["I’m filing a complaint with Heaven.", "Would you like to speak to my manager? Give me a moment to become him.", -10]],
    good:[
      ["Then stay until I get home.", "I’ll take the long way. We can watch the stars clock in.", 15],
      ["Tell me next week’s lottery numbers.", "Every time I make myself vulnerable, someone asks me that.", -15]],
    invite:"Could I see you on Sunday? It’s my one day off.",
    yes:"A single feather lands in your palm. It has a phone number on it. The area code is a constellation.",
    no:"A choir hums the first two notes of a breakup song. One stern look from the Angel and it stops."
  },
  "Camille": {
    intro:"At {place}, Camille is arguing with the candle. He turns it a quarter inch, studies your face and kisses his fingertips.",
    hook:"Alors, help me finish zis poem. ‘Your eyes are like…’ Tell me, what do you see in mine?",
    start:[
      ["My reflection. I look gorgeous.", "Ah, magnifique! A little vain, a little cruel. You write like a Parisian.", 10],
      ["A man who gave himself the better chair.", "Touché. Ze chair is yours. But I keep ze flattering light.", 5]],
    plan:"He pulls two tickets from his jacket. Tonight’s show is called “{plan}.” Even the tickets smell like his cologne.",
    bad:[
      ["Two stars. Your plot lacks subtlety.", "Oh là là. You wound me! Go on. What did you think of ze costumes?", 15],
      ["At least the bread has a real job.", "Pardon? I will have you know I am a very respected assistant manager at ze bowling alley.", -15]],
    good:[
      ["Write one for me. I’ll keep it.", "Pour toi? I already did. I ordered three coffees trying to get ze handwriting right.", 15],
      ["Do the receipts come with a refund?", "Mon Dieu. Even my mother just says ‘très joli’ and changes ze subject.", -10]],
    invite:"Demain matin, mon cœur? You, me, two cafés au lait. I know a bakery where ze croissants make grown men weep.",
    yes:"By morning, a handwritten poem waits beside your coffee. Camille has left the last line blank for you.",
    no:"Camille sighs, “C’est la vie,” and asks the waiter to wrap up the bread. Apparently they’re going home together."
  },
  "Horse": {
    intro:"You arrive at {place} just in time to see Horse quietly moving the salt shaker with his lips.",
    hook:"I’m sketching the cover of my new book. Can you look like you’ve just discovered a terrible family secret?",
    start:[
      ["Like this? I inherited a glue factory.", "Horrifying. Hold that expression.", 10],
      ["Can I sit on your back first?", "You’ve mistaken me for my cousin. He works in tourism.", -10]],
    plan:"His next book is called My First Day of {plan}. He’s brought you a tiny costume for research.",
    bad:[
      ["I’ll trot if you do the commentary.", "And here comes {player}, a magnificent specimen with absolutely no student debt! Sorry, I improvise.", 10],
      ["I’m reporting you to the human society.", "Fair. The judges have been taking bribes in sugar cubes.", -10]],
    good:[
      ["What happens on the very last page?", "The little girl gets to keep the horse. The horse gets to keep the little girl.", 15],
      ["Seriously, who holds the pencil?", "I’m going to eat this napkin in silence now.", -15]],
    invite:"Can I draw you again? In your own clothes this time?",
    yes:"He signs your portrait with a horseshoe. On the back he’s drawn a second chair beside his easel.",
    no:"Horse leaves a sketch of you galloping into the sunset. You have never looked faster."
  },
  "Mr. Booger": {
    intro:"Mr. Booger has a label maker, two pairs of safety scissors and a reserved table at {place}. Even the scissors have name tags.",
    hook:"Would it be odd if I kept the wrapper from your straw?",
    start:[
      ["Only if you forget to date it.", "I have a tiny stamp for that. Would you like to do the honors?", 10],
      ["It’s already in my mouth.", "I can wait. I brought a book.", -5]],
    plan:"You peel back a flap labeled OUR NEXT BIG THING. Underneath is a coupon for {plan}. It expired in 2008.",
    bad:[
      ["Hi, Mom. Can we have five minutes alone?", "She says yes. That tapping sound is her packing up the laminator.", 15],
      ["I think I’d rather date your mom.", "Please don’t. She’s already seeing the guy from Tuesday.", -15]],
    good:[
      ["Keep it. I’ll save the next one.", "Matching collections? I need to sit down. I am sitting down.", 15],
      ["Let’s throw one thing away together.", "Could we start with something less personal? Like the table?", -5]],
    invite:"There’s a blank page after this one. Want to help me fill it?",
    yes:"You slide a photo of the two of you into the album. He labels it FIRST REAL DATE.",
    no:"You hear a soft mechanical whir. The label maker prints CHARACTER DEVELOPMENT."
  },
  "Murray the Moth": {
    intro:"At {place}, Murray has put a little paper hat on the candle. He says it helps him concentrate.",
    hook:"I promised myself I’d make eye contact for ten whole seconds. Could you turn your phone face down?",
    start:[
      ["Done. Want me to count with you?", "One. Two. Three. Oh. Your eyes are actually quite bright too.", 10],
      ["What happens if I turn on the flashlight?", "Please don’t make me find out in public.", -10]],
    plan:"In tiny wing dust letters, Murray has written “{plan} after dark” on the tablecloth.",
    bad:[
      ["I won’t compete with a lamp. Pick one.", "You’re right. I’ve spent three years waiting for someone else to flip her switch.", 15],
      ["I think she’s looking at me, actually.", "Oh my God. She does have a type.", -10]],
    good:[
      ["Blow it out. I’ll stay.", "I was hoping you’d say that. I can still find your hand in the dark.", 15],
      ["Maybe we should just get LEDs.", "I’m trying to tell you something and you’re recommending my ex’s entire family.", -10]],
    invite:"There’s a meteor shower tonight. Would you sit beside me for it?",
    yes:"The first meteor streaks across the sky. For once, Murray misses it. He’s looking at you.",
    no:"He flutters toward a distant porch light, then thinks better of it and calls a cab."
  },
  "Truck": {
    intro:"Your table at {place} is vibrating. Truck is idling two inches from the bread basket.",
    hook:"Could you tell me if my left blinker works? I’d check myself, but I’m the whole truck.",
    start:[
      ["Yes. No. Yes. No. Yes.", "That took me a second. You’re funny, {player}.", 10],
      ["I’m billing you for this inspection.", "Do you take quarters? There’s a fortune under my seat.", 0]],
    plan:"The navigation display lights up. “In 300 feet, turn left for {plan}.” Truck misses the turn.",
    bad:[
      ["Cancel the fare. I want a date, not a shift.", "You’re right. Sorry, Greg. Your terminal is forty minutes that way.", 15],
      ["Greg, what’s your driver rating so far?", "Greg, remember who’s got your suitcase.", -10]],
    good:[
      ["Continue. I’m listening.", "Sorry. That sound was my wipers. It’s not raining.", 15],
      ["Have you tried muting her?", "That’s my emergency contact you’re talking about.", -10]],
    invite:"There’s a drive-in showing a double feature. Can I pick you up?",
    yes:"At the drive-in, Truck saves you the best seat. Halfway through the film he shyly folds in his mirrors.",
    no:"Truck makes a seventeen-point turn. You both wave politely every time he faces you again."
  },
  "Wheezy": {
    intro:"You get to {place} and find a little nose poking out from under a napkin. A fry hits the floor. The nose vanishes. So does the fry.",
    hook:"Can you scoot my chair closer? A little more. More. Perfect. Now I can put my chin on your knee without getting up.",
    start:[
      ["Want a scratch behind the ears?", "Mmm. Left a little. Ohhh, that’s the spot. Ignore my foot. She does her own thing.", 10],
      ["You could’ve just walked over here.", "And you could’ve brought snacks. Look at us both having room to grow.", -5]],
    plan:"Wheezy sniffs the itinerary. It says “{plan}.” She flips it over, rests her chin on it and is snoring before you can finish the sentence.",
    bad:[
      ["Fine. But I get the corner piece.", "Deal. Gimme your paw. No take-backs. And if I do the big sad eyes later, remember I’m a professional.", 15],
      ["I’m telling them it’s not your birthday.", "Wow. Okay, officer. You got a warrant for that cupcake?", -10]],
    good:[
      ["Let’s split it and take a nap.", "You get it. Come here. I’m gonna do three little circles first, then I’m all yours.", 15],
      ["Let’s go for a run afterward.", "A RUN? Sweetie, I get winded chasing a dream.", -10]],
    invite:"Hey. You wanna come over tomorrow? I’ve got a sunny spot on the couch. I could move my tail and make it a spot for two.",
    yes:"The next morning she sends a blurry picture of a pillow, two biscuits and the tip of her nose. “hurry. im saving yours. it’s getting hard.”",
    no:"Wheezy gives your hand one tiny lick goodbye. A minute later she texts, “are u gonna finish that tho”"
  },
  "Edward Cullen": {
    intro:"At {place}, Edward is staring at a glass of water. The ice has melted. He hasn’t blinked.",
    hook:"I’ve spent the last twenty minutes trying to think of a casual way to ask if you slept well.",
    start:[
      ["You could try ‘Did you sleep well?’", "Did you sleep well? Sorry. I’ve put the emphasis on ‘did’ and now it sounds accusatory.", 10],
      ["I had a really good dream about a werewolf.", "I see. I’m going to need a moment with this glass.", -10]],
    plan:"Edward slides over a handwritten invitation to try {plan}. The ink is still wet. He brought a fountain pen and a backup fountain pen.",
    bad:[
      ["Close the binder. Ask me how I feel.", "I’m terrified you’ll answer. But I’m listening.", 15],
      ["Turn to the page where I leave.", "There’s a whole appendix. I’d hoped we wouldn’t need it.", -15]],
    good:[
      ["I’m thinking I’d like to hold your hand.", "Thank you for telling me. Mine’s cold. Here, take my glove.", 15],
      ["Can you ask them to start at two thousand?", "They heard you. We may be here a while.", -5]],
    invite:"Could I play you something tomorrow? Just us. I’ll leave the binder at home.",
    yes:"You get a voice note at midnight. It’s a piano playing the rhythm your fingers tapped on the table.",
    no:"He vanishes in a blur. A second later he’s back. He forgot the spare pen."
  }
};
// Relationship progress is local to this browser. Questionnaire answers aren't saved.
const datesToMarry = 3;
const saveKey = "dateRoulette.relationships.v1";
let book = {}, temporary = false;
try {
  const saved = JSON.parse(localStorage.getItem(saveKey) || "{}");
  if (saved && typeof saved === "object" && !Array.isArray(saved)) book = saved;
} catch { temporary = true; }
function record(c) {
  return book[c.file] ||= {dates:0, married:false};
}
function saveBook() {
  try { localStorage.setItem(saveKey,JSON.stringify(book)); }
  catch { temporary = true; }
  renderBook();
}
const album = document.createElement("details");
album.className = "album";
const albumTitle = document.createElement("summary");
const albumList = document.createElement("div");
album.append(albumTitle,albumList);
panel.append(album);
style.textContent += `
  #game .album {margin:16px auto 0; width:min(92%,530px);font:15px/1.45 system-ui; color:#78204a}
  #game .album summary {cursor:pointer;font-weight:bold;text-align:center}
  #game .album section {padding:8px 0;display:flex;align-items:center;gap:8px;text-align:left;
    justify-content:space-between;border-bottom:1px dashed #efadc1}
  #game .album button {width:auto;font:600 14px system-ui;padding:7px 12px;box-shadow:none}
  #game .album small {margin-top:8px;text-align:center}
  #game .replies button.ring {color:#fff;background:#9d1648;border-color:#781236}
  #game.vn .wedding {text-align:center;color:#8d1549}
  #game.vn .wedding #dateText {text-align:center}
  #game.vn .wedding .step {background:#804004;border-color:#ffda8a}
`;
let canResume = false;
function renderBook() {
  const seen = cast.filter(c => record(c).dates > 0);
  const won = seen.filter(c => record(c).married).length;
  albumTitle.textContent = "♡ Date diary  ·  " + seen.length + "/" + cast.length + " met  ·  💍 " + won + " earned";
  albumList.replaceChildren();
  for (const c of seen) {
    const row = document.createElement("section");
    const r = record(c);
    row.textContent = c.name + " · " + r.dates + (r.dates === 1 ? " date" : " dates") +
      (r.married ? " · 🏆 Happily Ever After" : "");
    if (canResume && c !== person) {
      const resume = document.createElement("button");
      resume.type = "button";
      resume.textContent = "Date #" + (r.dates + 1);
      resume.onclick = () => { if (canResume && !switching) newDate(c); };
      row.append(resume);
    }
    albumList.append(row);
  }
  const note = document.createElement("small");
  note.textContent = "Expect a proposal on date #" + datesToMarry + ". " +
    (temporary ? "Progress lasts only for this session." : "Progress saves in this browser.");
  albumList.append(note);
  if (seen.length) {
    const reset = node("button",albumList,"Reset History");
    reset.style.cssText = "display:block;margin:14px auto;background:#fff2f4;color:#98214b;border:1px solid #be5379";
    const confirmBox = node("div",albumList);
    confirmBox.hidden = true;
    node("p",confirmBox,"Erase all dates, remembered choices, marriages and achievements in this browser? Your questionnaire and photo will stay. This can’t be undone.");
    const cancelReset = node("button",confirmBox,"Cancel");
    const erase = node("button",confirmBox,"Yes, erase history");
    erase.style.margin = "6px";
    reset.onclick = () => {
      reset.hidden = true;
      confirmBox.hidden = false;
      cancelReset.focus();
    };
    cancelReset.onclick = () => {
      confirmBox.hidden = true;
      reset.hidden = false;
      reset.focus();
    };
    erase.onclick = () => {
      if (switching || confirmBox.hidden || album.hidden) return;
      confirmBox.hidden = true;
      try {
        localStorage.removeItem(saveKey);
        temporary = false;
      } catch { temporary = true; }
      book = {};
      if (game.classList.contains("vn")) showQuestions();
      else { listPartners(); renderBook(); }
      person = requested = secondMemory = null;
      story = [];
      credited = noShow = wedding = false;
      round = 1;
      page = chemistry = 0;
      album.open = true;
      const message = node("small",albumList,temporary
        ? "Session cleared. Browser storage was unavailable, so older progress may return on reload."
        : "History cleared. Your next date will be date #1.");
      message.setAttribute("role","status");
      albumTitle.focus();
    };
  }

}
renderBook();

// Second date, later dates, and wedding vows for each partner.
const milestones = {
 "Alpha Brad":["Bro, I made the pancakes. One looks like a heart. The other nine look like Ohio.","I told the boys I’m busy. They asked if I was injured. I said, emotionally, I’m in the best shape of my life.","I hereby retire my jersey. We’re a doubles team now, babe."],
 "The Angel":["I reserved us a cloud. I checked. No chance of choir.","I used to know what would happen next. With you I like to be surprised.","For the first time in eternity, forever sounds a little short."],
 "Camille":["I brought ze croissants. I also brought a spare chair, in case you want to critique my seating again.","You’ve ruined me, mon cœur. I’m writing happy poetry. My publisher is furious.","Oui, mon amour. Five stars. I have no notes."],
 "Horse":["I brought my sketchbook. You’re on page one. Don’t turn to page two until I explain the hat.","I let you draw my good side last time. Today I’m trusting you with the other one.","I do. And yes, the rings really are tiny horseshoes."],
 "Mr. Booger":["I brought a glue stick and a clean page. Mom stayed home. I checked under the table twice.","I’m running out of room in our album. I’m starting to think we should buy the big one.","I saved every receipt. This marriage certificate might be my favorite piece of paper."],
 "Murray the Moth":["I picked the darkest corner. Look, I made it all the way over here without stopping at a single bulb.","I walked past a chandelier to get to you. Twelve arms. Crystal. Didn’t even slow down.","I do. You can leave the porch light off. I know my way home."],
 "Truck":["I washed the passenger seat. Even got the old fries out of the rails.","I saved your address as Home. The GPS lady got a little emotional.","Just married! I can’t believe I finally get to drag cans down the highway on purpose."],
 "Wheezy":["I saved you a spot on the couch. And half a biscuit. Okay, a quarter. Hurry up.","I got out of my sunny spot for you, {player}. The sun was STILL IN IT.","I do! Hang on. Was that the cake cart? I still do. Move."],
 "Edward Cullen":["I practiced the piano piece. My family has requested that I play literally anything else.","I left the binder at home. If I go quiet, it’s because I’m trying to improvise.","I’ve waited a century for this. I’m still going to cry in the pictures."]
};
let round = 1, credited = false, noShow = false, wedding = false;
function resetExtras() {
  stopVoice();
  leaveWedding();
  canResume = false;
  album.open = false;
  album.hidden = true;
  panel.classList.remove("wedding");
  replies.hidden = true;
  button.hidden = false;
}
function action(label, callback, special = false) {
  const el = document.createElement("button");
  el.type = "button";
  el.textContent = label;
  if (special) el.className = "ring";
  el.onclick = () => { if (!switching && !replies.hidden && el.parentNode === replies) callback(); };
  replies.append(el);
}
function actions() {
  button.hidden = true;
  button.onclick = null;
  replies.replaceChildren();
  replies.hidden = false;
}
const proposals = {
  "Alpha Brad":"I had a whole stadium speech planned. Then you smiled and I forgot the play. {player}, will you marry me?",
  "The Angel":"I’ve seen a thousand possible futures. In my favorite one, you still steal my side of the cloud. {player}, will you marry me?",
  "Camille":"I have one last line for our poem, mon cœur. {player}, will you marry me?",
  "Horse":"I’ve been drawing the last page of our book. There are two rings on it. {player}, will you marry me?",
  "Mr. Booger":"I saved a space in the album for a wedding photo. I hope it’s ours. {player}, will you marry me?",
  "Murray the Moth":"I saw a shooting star and wished I could come home to you every night. {player}, will you marry me?",
  "Truck":"I’ve got a full tank and a little ring in the cup holder. {player}, will you marry me?",
  "Wheezy":"I dug up my best biscuit for you. There’s a ring under it. {player}, will you marry me? I’ll even share my side of the couch.",
  "Edward Cullen":"There’s only one question I couldn’t rehearse. {player}, will you marry me?"
};
const selfFrame = node("figure",stage);
selfFrame.className = "selfFrame";
selfFrame.hidden = true;
const selfImage = node("img",selfFrame);
const initials = node("strong",selfFrame);
const ribbon = node("b",stage,"♥");
ribbon.className = "weddingHeart";
ribbon.hidden = true;
actor.classList.add("partnerFrame");
style.textContent += `
 #game.ceremony .cafe { display:none }
 #game.ceremony .stage { --portraitSize:min(40vw,37svh,380px); min-height:max(235px,48svh); }
 #game.ceremony .stage .partnerFrame, #game.ceremony .selfFrame {
   position:absolute;inset:53% auto auto 50% !important;margin:0;display:grid;place-items:center;
   width:var(--portraitSize);height:calc(var(--portraitSize) * 1.14);box-sizing:border-box;
   background:radial-gradient(#fff9e9,#ffd6df);border:5px solid #fff8ea;border-radius:48% 48% 16% 16%;
   overflow:hidden;box-shadow:0 0 0 3px #d2a252,0 12px 30px #56123a55;
   animation:none;translate:none;rotate:none;transform:translate(6%,-50%) !important;
 }
 #game.ceremony .selfFrame {transform:translate(-106%,-50%) !important}
 #game.ceremony .selfFrame strong {font:italic bold clamp(34px,7vw,90px) Georgia;color:#a62354}
 #game.ceremony .selfFrame img, #game.ceremony .partnerFrame #character {
   position:absolute;inset:0;width:100%;height:100%;margin:0;object-fit:cover;object-position:50% 35%;transform:none!important
 }
 #game.ceremony .partnerFrame #character {object-fit:contain;object-position:center bottom}
 #game.ceremony .weddingHeart {position:absolute;left:50%;top:57%;transform:translate(-50%,-50%);
   color:#c52757;font-size:clamp(42px,7vw,90px);text-shadow:0 3px 0 white,0 0 15px #ffeccc}
 #game.ceremony .scriptPanel {background:#fffcf4f7;border-color:#deb875}
`;
function leaveWedding() {
  if (wedding) setTrack("");
  game.classList.remove("ceremony");
  selfFrame.hidden = ribbon.hidden = true;
  selfImage.removeAttribute("src");
}
function weddingScene() {
  wedding = true;
  entrance?.cancel();
  game.classList.add("ceremony");
  panel.classList.add("wedding");
  showBackground("Just married");
  actor.style.visibility = "visible";
  selfFrame.hidden = ribbon.hidden = false;
  selfImage.hidden = !photoURL;
  initials.hidden = !!photoURL;
  if (photoURL) {
    selfImage.src = photoURL;
    selfImage.alt = answers.player;
  } else {
    initials.textContent = Array.from(answers.player.trim())[0].toUpperCase();
  }
  edit.hidden = false;
  progress.textContent = "💍 Just married!";
  writeLine("🏆 Achievement unlocked · Happily Ever After\n{player} & {date}\n\n“" + milestones[person.name][2] + "”\n\n♥ Date score " + chemistry + "/100",true);
  resultActions();
  if (!switching) speak(person);
  textBox.focus({preventScroll:true});
}
function marry() {
  const r = record(person);
  if (noShow || r.married || round < datesToMarry || switching) return;
  if (!credited) { r.dates++; credited = true; }
  r.married = true;
  saveBook();
  replies.hidden = true;
  stopVoice();
  setTrack("weddingmarch.mp3");
  transition(weddingScene);
}
function resultActions() {
  const r = record(person);
  canResume = true;
  album.hidden = false;
  renderBook();
  actions();

  action((r.married ? "Married date" : "Date") + " #" + (r.dates+1) + " with " + person.name, () => newDate(person));
  action("🎲 Roll someone else", () => newDate());
}
function familiarFace() {
  setTrack("");
  showPortrait(person,true);
  progress.hidden = false;
  progress.textContent = "A familiar face";
  edit.hidden = false;
  writeLine("You matched with {date} again at {place}.\nWant to pick up where you left off?",true);
  actions();
  action("♥ Start date #" + round + " with " + person.name, () => newDate(person, true));
  action("🎲 Roll someone else", () => newDate());
  game.scrollIntoView({block:"start"});
}

const returnTo = document.createElement("select");
const returnLabel = document.createElement("label");
returnLabel.textContent = "Who would you like to meet?";
returnLabel.append(returnTo);
returnTo.style.cssText = "display:block;width:100%;padding:10px;border:2px solid #ed9db7;border-radius:12px;background:white;color:#78204a;font:16px system-ui";
form.append(returnLabel);
let requested = null;
function listPartners() {
  returnTo.replaceChildren();
  returnTo.append(new Option("Surprise me!", ""));
  for (const c of cast) if (record(c).dates) {
    returnTo.append(new Option(c.name + " · Date #" + (record(c).dates+1),c.file));
  }
  returnLabel.hidden = returnTo.options.length === 1;
}
// Each episode has two conversations and a closing invitation.
// The first choice on date two is remembered by character, even after a reload.
const episodes = {
  "Alpha Brad": [
    {
      intro:"Brad slides a stack of protein pancakes across the table. Each pancake has a jersey number.",
      question:"Bro, the team needs a name before we enter the couples’ breakfast league. What’s the call?",
      options:[
        ["The Bench Warmers.", "Yo. Humble. Dangerous. Nobody scouts the bench.", 10],
        ["Two Hot People and a Fork.", "That’s so many letters, dude. I’m gonna need a bigger chest.", 5]],
      detail:"The grand prize is a year’s supply of {meal}. Brad is warming up his jaw.",
      trouble:"The referee disqualifies Brad. He’s been hiding pancakes in his hood.",
      lucky:"Brad wins the first heat, then gives his medal to a kid with a whisk.",
      confession:"Real talk, {player}. My dad’s here. Can you pretend I’m good at this?",
      replies:[
        ["I’ll start a chant. What’s his name?", "Also Brad. Oh man. He’s standing up. He thinks it’s for HIM.", 15],
        ["Tell him you came here to flirt.", "Dude. You’re right. DAD! I’M ON A DATE!", 5]],
      close:["Wanna come to awards night as my plus-one?", "Only if I get a jersey.", "Brad sends fourteen font options before you get home.", "I’m hanging up my fork.", "Brad solemnly retires your number. It’s a fraction."]
    },{
      memory:["Brad has embroidered THE BENCH WARMERS on two enormous jackets.", "Brad turns around to show you the team name. ‘AND A FORK’ trails all the way down his shorts."],
      intro:"Brad hands you a VIP pass to a ceremony he’s organized entirely by himself.",
      question:"Okay, MVP. I’ve got a speech. Do I read it or just go full send?",
      options:[
        ["Full send, big dog.", "Cool. Cool cool cool. I think about you when I’m doing squats. Wow. That was supposed to stay in.", 10],
        ["Give me the cards. I’ll read your part.", "Skip the bit that says ‘pause for screaming.’ That’s a stage direction.", 5]],
      detail:"He presents you with a glittering trophy for excellence in {plan}.",
      trouble:"His teammates burst out of hiding a full minute early and start chanting KISS.",
      lucky:"From the back, his dad silently holds up a hand-painted ten.",
      confession:"Can I tell the boys I’m done playing the field?",
      replies:[
        ["Tell me first. Quietly.", "Okay. I like you. A lot. Is this what an inside voice sounds like?", 15],
        ["You’re still on a ten-day contract.", "Brutal, coach. Fair, but brutal.", -10]],
      close:["One last victory lap? Just us?", "Take my hand, champ.", "He walks the whole lap at your pace. His watch thinks he’s asleep.", "I’ll cheer from here.", "He blows you a kiss and promptly trips over the podium."]
    }
  ],
  "The Angel": [
    {
      intro:"A tiny rain cloud hangs over your glass. The Angel is trying to refill it without soaking the menu.",
      question:"I have been granted ONE frivolous miracle. What shall we do with it?",
      options:[
        ["Give the cloud a little face.", "BEHOLD. His name is Dennis. He’s shy.", 10],
        ["Let me hear what the stars gossip about.", "Brace yourself. Most of it concerns the moon’s new bangs.", 5]],
      detail:"A silver tray of {meal} descends on a shaft of light. Somewhere, a harp tunes itself.",
      trouble:"An invoice arrives for unauthorized use of heavenly catering.",
      lucky:"The receipt is signed ‘On the house. Love, Upstairs.’",
      confession:"I’ve never had an evening off. What do mortals do when nobody needs saving?",
      replies:[
        ["Here. Do absolutely nothing with me.", "…Oh. I can hear my own wings.", 15],
        ["Usually I just scroll until my eyes hurt.", "ALL of them? That could take centuries.", 0]],
      close:["Would you stand beside me at my performance review?", "I’ll be your character witness.", "Your calendar adds an appointment for the beginning of time.", "I’m scared of upper management.", "A small thunderclap acknowledges your honesty."]
    },{
      memory:["Dennis floats in wearing a tiny tie. Apparently he’s the star witness.", "The stars have submitted a transcript of your conversation. The moon has redacted several pages."],
      intro:"A glowing file lands between you. The charge is ‘Excessive attention to one mortal.’",
      question:"How do we plead?",
      options:[
        ["Guilty. Extremely guilty.", "Please let the record show that I am blushing in seven dimensions.", 10],
        ["I’d like to cross-examine the sun.", "Bold. It hasn’t been under oath since the eclipse.", 5]],
      detail:"Exhibit A is a sketch of the two of you trying {plan} instead of answering prayers.",
      trouble:"The judge sentences the Angel to a millennium of supervised small talk.",
      lucky:"The judge draws a heart in the margin and dismisses the case.",
      confession:"I could erase this afternoon from history. Would you want me to?",
      replies:[
        ["No. I want to remember your face.", "Which one? Sorry. Nervous joke. I want to remember yours too.", 15],
        ["Just erase the courtroom sketch.", "Agreed. They gave me far too few chins.", 0]],
      close:["May I walk you home the mortal way?", "One foot at a time.", "It takes three hours. The Angel stops to admire every pebble.", "I’ll take the express cloud.", "You arrive home yesterday with a handwritten apology for the timing."]
    }
  ],
  "Camille": [
    {
      intro:"Camille sets down two identical paper bags. He has drawn a tiny skull on one.",
      question:"A blind tasting, mon cœur. Which croissant came from a petrol station?",
      options:[
        ["The one with the skull.", "Zat is my family crest. My grandmother was a pirate.", 5],
        ["Neither. You baked both.", "Ah! You saw ze flour on my trousers. I am undone.", 10]],
      detail:"The secret filling is {meal}. He watches you take a bite with the intensity of a bomb technician.",
      trouble:"A grocery receipt slips out. Both pastries were bought frozen.",
      lucky:"You find a tiny note baked into the crust. It reads ‘You have crumbs on your nose.’",
      confession:"I told my mother you were a famous food critic. She wants a quote.",
      replies:[
        ["‘I came for the pastry. I stayed for the baker.’", "Oh. I must write zat down before I do something embarrassing.", 15],
        ["‘Defrost thoroughly before serving.’", "She will put that on my tombstone.", -5]],
      close:["May I paint your portrait next time?", "Only if you paint my good side.", "He texts to ask which side. Then he sends ‘Both. Forgive me.’", "Let’s leave some mystery.", "He sketches your crumbs instead and titles it Absence."]
    },{
      memory:["Your portrait already bears the pirate crest. Camille says his grandmother has approved you.", "Camille has dusted the canvas with flour. ‘You recognized my signature once already.’"],
      intro:"He’s arranged a private exhibition. There’s one painting, a velvet rope and a very bored security guard.",
      question:"I cannot decide on ze title. What would you call us?",
      options:[
        ["Two Fools in Excellent Lighting.", "Magnifique. Even ze guard smiled.", 10],
        ["Untitled, pending legal advice.", "So modern. So hostile. I adore it.", 5]],
      detail:"You peel back the curtain. It’s a painting of the two of you attempting {plan}, in the style of a royal coronation.",
      trouble:"A red sticker says SOLD. His mother paid twelve euros.",
      lucky:"The guard takes a photo and quietly sets it as his lock screen.",
      confession:"Ze truth? I painted you from memory. I had to look in a mirror to remember my own face.",
      replies:[
        ["Let me paint you next.", "Then I must practice being looked at without posing.", 15],
        ["Your ears are a little generous.", "Zose are historically accurate ears.", -5]],
      close:["One dance before ze gallery closes?", "Take the lead.", "He hums a waltz. The guard turns the velvet rope into a limbo bar.", "I’d rather look a little longer.", "Camille stands beside you in silence. For him, this is a personal record."]
    }
  ],
  "Horse": [
    {
      intro:"Horse slides a picture book toward you with his nose. The cover is blank except for a very small hat.",
      question:"My publisher wants a detective. Who’s under the hat?",
      options:[
        ["A tiny horse riding a much tinier horse.", "A logistical nightmare. Hand me the fine pencil.", 10],
        ["A woman who suspects every horse.", "At last, an adversary worthy of my hoof.", 5]],
      detail:"The first clue is a suspicious trail of {meal}. Horse is trying very hard to preserve the evidence.",
      trouble:"He eats the final clue. The case goes cold.",
      lucky:"Under the plate is a hoofprint. He gasps at his own plot twist.",
      confession:"Would a reader believe the villain did it because he was lonely?",
      replies:[
        ["Let him tell us himself.", "I’ve never given him a speech bubble. That’s a good idea.", 15],
        ["Give him a really evil mustache.", "I can do that. I went through a mustache period.", 0]],
      close:["Will you come to the book launch?", "I’m bringing a hat.", "He carefully pencils your name under ‘co-author.’", "I’d rather read it alone.", "He signs your copy with a carrot-scented bookmark."]
    },{
      memory:["Two tiny horses share a single trench coat on the cover. The hat fits perfectly.", "The detective is interrogating a rocking horse. She appears to be winning."],
      intro:"It’s launch night. Horse has hidden behind a menu considerably smaller than his head.",
      question:"What if they ask me to read aloud? I do a terrible horse voice.",
      options:[
        ["I’ll do the horse. You do the humans.", "Can you sound a little more disillusioned? He’s divorced.", 10],
        ["Just neigh. Trust the audience.", "Experimental. My agent will hate it. Good.", 5]],
      detail:"A child asks why there’s a whole chapter about {plan}. Horse points to you.",
      trouble:"A critic calls the romance ‘unrealistic.’ Horse starts eating the review.",
      lucky:"A kid in the front row asks you both to sign a tiny cowboy boot.",
      confession:"You know the dedication that says ‘To the one who stayed for the ending’?",
      replies:[
        ["I was hoping you meant me.", "I did. I rewrote it eleven times.", 15],
        ["I assumed it was your editor.", "He left halfway through chapter two.", -5]],
      close:["Want to write the sequel together?", "Start with us.", "The first drawing is two chairs and a suspiciously small hat.", "I’ll be your first reader.", "An envelope marked TOP SECRET arrives before breakfast."]
    }
  ],
  "Mr. Booger": [
    {
      intro:"Mister arrives carrying a biscuit tin and two tiny shovels. He checks under the table for his mother.",
      question:"We’re making a time capsule. What should future archaeologists know about us?",
      options:[
        ["We were royalty. Put in a paper crown.", "Excellent. I’ve always wanted a hereditary title.", 10],
        ["We owed each other twelve dollars.", "A financial mystery. I’ll include two contradictory receipts.", 5]],
      detail:"He tries to preserve a sample of {meal} in a sandwich bag.",
      trouble:"The bag bursts. Your future civilization smells terrible.",
      lucky:"He settles for a drawing. It has a little face.",
      confession:"I keep things because I’m afraid I’ll forget what it felt like to be here.",
      replies:[
        ["Let’s record our voices.", "Say my name again? I want a spare copy.", 15],
        ["Do you keep everything?", "No. I threw away a rubber band in April.", 0]],
      close:["Meet me for the grand excavation?", "How long are we waiting?", "He sets a timer for thirty-six hours.", "Let history decide.", "He draws a treasure map on your receipt."]
    },{
      memory:["He greets you as Your Majesty. Two paper crowns sit on the table.", "A handwritten bill has arrived. With interest, your imaginary debt is now twelve dollars and a hug."],
      intro:"The time capsule is open. Mister claims somebody has tampered with the future.",
      question:"There’s a letter inside from us in ten years. Should we read it?",
      options:[
        ["Read it in your oldest voice.", "Ahem. Dear youths. Our knees have betrayed us.", 10],
        ["Let me check the handwriting.", "It’s suspiciously similar to my mother’s, isn’t it?", 5]],
      detail:"The letter predicts a long and lucrative career in {plan}.",
      trouble:"The final page is an itemized list of grandchildren, including middle names.",
      lucky:"There’s a photograph of two empty rocking chairs facing the sea.",
      confession:"I wrote one sentence myself. ‘I hope you still laugh when I lose the scissors.’",
      replies:[
        ["Check your left pocket, sweetheart.", "Oh. You know where I put things.", 15],
        ["Which pair?", "The ceremonial ones. Obviously.", 0]],
      close:["Could we leave the next page blank?", "Let’s find out together.", "For once, he forgets to take a picture.", "Give me the pen.", "You draw a dotted line and write ‘Open in ten years.’"]
    }
  ],
  "Murray the Moth": [
    {
      intro:"Murray wears a miniature sleep mask pushed up like a headband. He’s here to practice ignoring bright objects.",
      question:"I need a safe word in case I start drifting toward the lights.",
      options:[
        ["Lampshade.", "A little provocative, but memorable.", 5],
        ["Pumpernickel.", "Perfect. Bread has never tempted me.", 10]],
      detail:"He opens a foil packet of {meal}. The wrapper catches the light.",
      trouble:"Murray dives headfirst into the foil. Only his little shoes are visible.",
      lucky:"He folds the shiny wrapper into a star and gives it to you.",
      confession:"Do you think I can watch a meteor shower without embarrassing myself?",
      replies:[
        ["I’ll hold on to you.", "Both hands, please. I have a lot of lift.", 15],
        ["I could bring a net.", "I have complicated feelings about nets.", -10]],
      close:["Tomorrow night? I checked the sky forecast.", "I’ll bring a blanket.", "He sends a packing list. It just says ‘YOU’ twice.", "I’ll keep my feet on the ground.", "He sends a little wing-print goodnight."]
    },{
      memory:["Murray has written LAMPSHADE on his cuffs. He blushes when you notice.", "Murray hands you a loaf of pumpernickel. ‘Emergency equipment.’"],
      intro:"The sky goes dark. Somewhere overhead, the first meteor draws a silver line.",
      question:"Quick! We get one wish each. Are we coordinating?",
      options:[
        ["You wish for me. I’ll wish for you.", "Then we’re already done.", 10],
        ["I’m using mine on cheaper rent.", "Oh. That’s so much smarter.", 5]],
      detail:"He admits he spent all afternoon practicing {plan} so you’d have something to do if it got cloudy.",
      trouble:"A stadium floodlight switches on. Murray grips your sleeve with every available limb.",
      lucky:"A firefly lands between you. Murray politely introduces you as his date.",
      confession:"I thought I’d spend all night looking up. I keep looking sideways instead.",
      replies:[
        ["Move a little closer.", "Mind the wing. No, the other one. There.", 15],
        ["Is there a light behind me?", "There is. I had to check just now.", 0]],
      close:["Can we stay until the last one?", "I’ve got all night.", "At dawn, he’s asleep in your pocket.", "Walk me home?", "He shields your eyes from the sunrise with one soft wing."]
    }
  ],
  "Truck": [
    {
      intro:"Truck has taped a hand-drawn movie ticket to the windshield. The seat assignment is FRONT LEFT.",
      question:"You get to pick the movie. What are we watching?",
      options:[
        ["A car chase. I want live commentary.", "Oh, I know the stunt van. Absolute sweetheart.", 10],
        ["A romance. No talking through the kiss.", "I’ll put my phone and my horn on silent.", 5]],
      detail:"The cup holders are full of {meal}. Truck has made a heroic effort to fit it all in.",
      trouble:"Halfway through the movie, the radio picks up a drive-through order for thirty tacos.",
      lucky:"The movie’s love song comes through perfectly. Truck turns the bass down so you can hear the words.",
      confession:"Are you cold? I’m sweating coolant trying to guess.",
      replies:[
        ["A little. Can I have the heated seat?", "Been waiting all night to press that button.", 15],
        ["You could just ask me.", "I did. It took me forty miles to work up to it.", 0]],
      close:["Want to teach me to parallel park sometime?", "I’ll bring cones.", "He sends you a calendar invite titled PLEASE BE PATIENT.", "I like my toes.", "He promises to practice somewhere empty."]
    },{
      memory:["The stunt van from the movie has sent a signed headshot. It’s a license plate.", "Truck has learned the movie’s love theme. He plays it with two short honks and one very long one."],
      intro:"Six orange cones stand in a row. Truck is trying to squeeze into a space marked COMPACT.",
      question:"Okay, coach. Talk me through it.",
      options:[
        ["Little left. A little more. Perfect.", "Did you just call me perfect? I’m putting that on my registration.", 10],
        ["Have you considered becoming a bicycle?", "I tried a roof rack once. Didn’t feel like me.", -5]],
      detail:"A sticker on his bumper reads ‘I brake for {plan}.’",
      trouble:"One cone disappears. A very small orange tip sticks out of the glove box.",
      lucky:"All six cones survive. The parking attendant applauds.",
      confession:"I’ve got a spare key. I keep thinking maybe you should have it.",
      replies:[
        ["I’ll put it next to my house key.", "That little jingle? That’s my new favorite sound.", 15],
        ["Does this make me responsible for oil changes?", "No. I’m looking for a partner, not a mechanic.", 0]],
      close:["One more lap around the block?", "Take the scenic route.", "He sets the GPS to avoid highways, tolls and goodbyes.", "Let’s stay parked.", "The meter expires. Neither of you moves."]
    }
  ],
  "Wheezy": [
    {
      intro:"Wheezy has claimed the sunny chair at {place}. A single paw is holding the other one for you.",
      question:"Okay, babe. We have one blanket and approximately zero ambition. What’s the move?",
      options:[
        ["Make a blanket fort.", "Excellent. You’re construction. I’m the little princess who lives inside.", 10],
        ["Wrap you up like a burrito.", "Tuck my paws in. Leave my face out. I’m expecting deliveries.", 5]],
      detail:"She’s apparently asleep. You whisper ‘{meal}’ and both ears snap upright.",
      trouble:"A waiter asks who ordered eleven sides. Wheezy points a paw at you without opening her eyes.",
      lucky:"She nudges the last bite toward you. Her paw stays on it for a very long second.",
      confession:"Do you think I’m lazy? Be honest. Actually, be nice. I’m having a very big day.",
      replies:[
        ["You’ve got a real gift for being cozy.", "Correct. Now put your hand back on my head.", 15],
        ["You took a nap halfway through a yawn.", "And I’d do it again.", 0]],
      close:["Wanna come to my birthday party? This one’s real. Probably.", "I’ll bring a cake.", "She texts ‘what flavor’ before you finish saying cake.", "I’m not lying to another waiter.", "She sends you a photo of an empty plate captioned ‘ur loss.’"]
    },{
      memory:["The blanket fort is back. A crooked sign says NO CATS. Underneath, in smaller letters, AND YES {player}.", "A tightly rolled blanket burrito scoots toward you. A nose emerges, followed by one very dramatic sneeze."],
      intro:"Wheezy wears a birthday crown over one ear. She’s put a matching one on your chair.",
      question:"Before we start, do you know how old I am? Because we need to give the same answer.",
      options:[
        ["Old enough to order your own dinner.", "Rude. Accurate, but rude. Hold my paw while I talk to the waiter.", 5],
        ["A lady never tells.", "Ooooh. That’s good. I’m keeping you.", 10]],
      detail:"The party schedule says ‘{plan}’ at six. She’s crossed it out and written ‘digest.’",
      trouble:"The waiter recognizes her. He’s brought a photo album of her six birthdays this month.",
      lucky:"The waiter brings a little dog-safe cake. Her tail nearly clears the table.",
      confession:"I saved you the frosting flower. Don’t make it weird. I just like you more than frosting. A little.",
      replies:[
        ["You’re getting frosting on my sleeve.", "That’s a later snack. You’re welcome.", 0],
        ["I love you too, you little loaf.", "Oh. My tail’s doing that thing. Quick, grab the glasses.", 15]],
      close:["Can I use your lap as a pillow for five minutes?", "Okay. Five minutes.", "Forty minutes later your leg is asleep. Wheezy is dreaming so hard she’s chasing something with all four feet.", "My arm’s free instead.", "She rests her chin on your wrist. ‘Fine. But I’m leaving a review.’"]
    }
  ],
  "Edward Cullen": [
    {
      intro:"Edward sets a small keyboard on the table. There’s a sticky note over the demo button that says NEVER AGAIN.",
      question:"I wrote something for you. Would you rather hear the first version or the honest one?",
      options:[
        ["The honest one.", "Then forgive the middle. That’s where I realized I was nervous.", 10],
        ["The first version. No editing.", "All right. Somewhere around minute nine I discover restraint.", 5]],
      detail:"A server arrives with {meal}. Edward works the clatter of the plates into the melody.",
      trouble:"His sleeve hits DEMO. A cheerful polka drowns out a century of classical training.",
      lucky:"When the last note fades, the entire room waits a beat before applauding.",
      confession:"I usually know what an audience thinks. With you I have to ask. Did you like it?",
      replies:[
        ["Play the part where your hands shook again.", "You noticed. That was my favorite part too.", 15],
        ["I’m more of a polka person.", "I’m beginning to regret giving you a choice.", -5]],
      close:["Will you watch the sunrise with me?", "I’ll bring sunglasses.", "He asks you to pack a second pair. For you.", "I’m not a morning person.", "He sends a recording titled Sunrise, for Whenever You Wake Up."]
    },{
      memory:["Edward plays the nervous middle passage on the rim of his glass. His hands are steady this time.", "A nine-minute recording arrives on your phone. He’s titled it A Brief Introduction."],
      intro:"The sky is turning pink. Edward has brought two umbrellas, a parasol and a very small tube of SPF 100.",
      question:"I haven’t done this with someone in a long time. Where should we sit?",
      options:[
        ["Right here. You can share my shade.", "Then I’ll have to sit rather close. How unfortunate.", 10],
        ["In the sun. I want the full effect.", "I should warn you that birds sometimes mistake me for water.", 5]],
      detail:"He tells you he once spent an entire decade learning {plan}. He was terrible at it.",
      trouble:"The sun catches his wrist. A passing cyclist stops to ask if you’re selling disco balls.",
      lucky:"A thousand tiny rainbows settle across your hands.",
      confession:"Sometimes I’m afraid you’ll remember the sparkle and forget everything I actually said.",
      replies:[
        ["I remember every note you played.", "I think that’s the first time I’ve been glad I couldn’t hear a thought before it was spoken.", 15],
        ["Sorry. What did you just say?", "I walked right into that one.", -5]],
      close:["Stay until the sun clears the rooftops?", "Just a little longer.", "He closes the parasol. The two of you turn the entire street into a stained-glass window.", "Walk me back instead.", "He takes the shaded side of the street and offers you his arm."]
    }
  ]
};

let secondMemory = null;
let chemistry = 0;
function offerReplies(options) {
  button.hidden = true;
  replies.hidden = false;
  replies.replaceChildren();
  const here = page;
  const order = options[0][3] === "marry" || Math.random() < 0.5 ? options : options.slice().reverse();
  for (const [line, reaction, points, decision] of order) {
    const reply = document.createElement("button");
    reply.type = "button";
    reply.textContent = line;
    reply.onclick = () => {
      if (switching || here !== page || replies.hidden || reply.parentNode !== replies) return;
      if (decision === "marry") { marry(); return; }
      if (round === 2 && secondMemory === null) {
        // Use the original reply, not its shuffled screen position.
        secondMemory = options.findIndex(option => option[0] === line);
      }
      chemistry = Math.max(0,Math.min(100,chemistry + points));
      const response = decision ? ["Narrator",reaction] : [person.name,"“"+reaction+"”",null,true];
      if (decision) {
        const status = decision === "decline" ? "You chose to take things slowly." : round === 2 || round === 3 ? (chemistry >= 70 ? "Sparks flew!" : chemistry >= 45 ? "There’s a little chemistry." : "Well, that was awkward.") : decision === "no" ? "You called it a night." :
          chemistry >= 70 ? "It’s a match!" : "You’re giving it another shot.";
        story[story.length-1][1] = "♥ " + chemistry + "/100 with {date}\n" + status +
          "\n\nYour replies, preferences and the date’s behavior shaped your score.";
      }
      story.splice(page+1,0,[answers.player,"“"+line+"”"],response);
      if (decision === "decline") story.splice(page+3,0,[person.name,"“Thank you for telling me. We can take our time.”",null,true]);
      page++;
      showPage();
    };
    replies.append(reply);
  }
  replies.querySelector("button").focus({preventScroll:true});
  panel.scrollIntoView({block:"nearest"});
}
let person, story;
function newDate(chosen = requested, keepPlace = false) {
  requested = null;
  resetExtras();
  secondMemory = null;
  page = 0;
  credited = noShow = wedding = false;
  const lastPlace = rolled.place;
  const options = cast.filter(c => c !== person);
  person = chosen || options[Math.floor(Math.random()*options.length)];
  for (const [key, list] of Object.entries(lists)) {
    rolled[key] = list[Math.floor(Math.random()*list.length)];
  }
  if (keepPlace) rolled.place = lastPlace;
  rolled.date = person.name;
  round = record(person).dates + 1;
  form.hidden = true;
  button.removeAttribute("form");
  button.type = "button";
  game.classList.add("vn");
  stage.hidden = false;
  if (!chosen && round > 1) return familiarFace();
  const picnic = Math.random() < favoriteChance;
  const activity = Math.random() < favoriteChance;
  const disaster = Math.random() < disasterChance;
  const route = routes[person.name];
  rolled.plan = activity ? answers.hobby : answers.worstHobby;
  rolled.meal = picnic ? answers.food : answers.worstFood;
  // Tag character lines so a player with the same name never triggers a voice.
  const say = (line, choices) => [person.name, "“" + line + "”", choices, true];
  const narrate = line => ["Narrator", line];
  const ask = say;
  const [setup,excuse] = disasters[person.name];
  const foodMoment = {
    "Alpha Brad":"Brad unscrews a protein shaker and pours out {meal}.",
    "The Angel":"A warm beam of light deposits {meal} directly onto your plate.",
    "Camille":"The waiter lifts a silver lid. It’s {meal}, served on a framed photograph of Paris.",
    "Horse":"Horse nudges a covered dish across the cloth. His handwritten menu reads “{meal}.”",
    "Mr. Booger":"He takes a Polaroid of {meal} before you’re allowed to touch it.",
    "Murray the Moth":"Murray peels a tiny foil star off a package of {meal} and sticks it to your sleeve.",
    "Truck":"The glove box pops open. A bag labeled “{meal} for {player}” slides out.",
    "Wheezy":"Wheezy’s ears perk up three seconds before the waiter appears with {meal}. Her tail starts thumping against your chair.",
    "Edward Cullen":"Edward sets down {meal}. He watches you pick up the fork like someone waiting for a verdict."
  };
  // Personal callbacks and a last word in each character's own scene.
  const [reflection, accept, decline] = [
    ["Brad has written “{green}” on his wrist tape. Under it, in smaller letters, “ASK A FOLLOW-UP QUESTION.”", "I’ll bring the syrup, big dog.", "Let’s leave it at a fist bump."],
    ["A little cloud forms the words “{red}.” You really need to check your profile’s privacy settings.", "Save me a cloud.", "I need a weekend on Earth."],
    ["In the margin of his poem, Camille has underlined “{on}” twice. Once in red.", "Oui, but you’re buying.", "Non, merci. Enjoy the croissants."],
    ["Horse has illustrated your beige flag, “{beige}.” Somehow it looks heroic.", "You can draw me if I draw you.", "I’m hanging up my modeling career."],
    ["There’s a sticky tab marked “{off}.” You firmly close the album.", "I’ve got a picture for that page.", "Let’s close the book here."],
    ["He’s written “{green}” under one wing. It takes you a moment to realize he’s studying for this.", "I’ll bring a blanket.", "I think I’ll watch from home."],
    ["Your phone connects to Truck’s stereo. A voice reads out “Biggest turn-ons: {on}.” You yank the cable.", "I’ll bring the popcorn.", "I’m taking the bus home."],
    ["You wrote “{beige}” under beige flags. You might add “pretends to be asleep until somebody opens a bag.” One ear swivels toward your pocket.", "I’ll bring snacks and a blanket.", "I think you and the couch have something special."],
    ["A note falls from Edward’s pocket. “Avoid: {off}.” The rest is a list of synonyms.", "One song. Just us.", "I’d like a quiet night alone."]
  ][cast.indexOf(person)];
  chemistry = 50 + (picnic ? 10 : -10) + (activity ? 10 : -10) + (disaster ? -10 : 10);
  story = [
    narrate(route.intro), say(person.hello), ask(route.hook,route.start),
    narrate(foodMoment[person.name]), say(picnic ? person.good : person.bad),
    narrate(route.plan),
    ...(disaster ? [narrate(setup),ask(excuse,route.bad)] : [ask(person.secret,route.good)]),
    narrate(reflection),
    ask(route.invite, [
      [accept,route.yes,0,"yes"],
      [decline,route.no,0,"no"]
    ]),
    ["Date results",""]
  ];
  if (round === 2 || round === 3) {
    const scene = episodes[person.name][round - 2];
    const [invite, yes, happy, no, leave] = scene.close;
    const callback = scene.memory?.[record(person).memory];
    const encounter = "Date #" + round + " · {place}\n";
    story = [
      narrate(encounter + scene.intro),
      ...(callback ? [narrate(callback)] : []),
      ask(scene.question, scene.options),
      narrate(scene.detail),
      narrate(disaster ? scene.trouble : scene.lucky),
      ask(scene.confession, scene.replies),
      ask(invite, [[yes,happy,0,"yes"],[no,leave,0,"no"]]),
      ["Date results",""]
    ];
    // Score only the preference the player actually encounters.
    const favorite = round === 2 ? picnic : activity;
    chemistry = 50 + (favorite ? 15 : -15) + (disaster ? -10 : 10);
  } else if (round > 3) {
    const returning = milestones[person.name];
    const welcome = record(person).married ? "Hey, {player}. I still get butterflies when I see my wedding ring." : returning[round === 2 ? 0 : 1];
    const question = round % 2 === 0 ?
      ask("Quick question. What made you want to see me again?", [
        ["You make me laugh even when I don’t mean to.", "That was the nicest possible way to call me ridiculous.", 10],
        ["I left my charger at our last date.", "I thought that was a very practical love letter.", -5]]) :
      ask("I brought you {gift}. Too soon?", [
        ["I’m keeping this forever.", "Oh, good. I almost kept it myself.", 10],
        ["Did you keep the receipt?", "It was a very strict yard sale.", -5]]);
    story.splice(0,3,narrate("Date #" + round + " · {place}\n{date} is already waving from your table."),say(welcome),question);
  }
  // The third date always happens. A declined proposal can return on a later date.
  const proposing = round >= datesToMarry && !record(person).married;
  if (proposing) {
    story.splice(-2,1,
      narrate("{date} reaches across the table. A small velvet box opens in the candlelight."),
      ask(proposals[person.name], [
        ["Yes, I’ll marry you!", "", 0, "marry"],
        ["No, I’m not ready.", "{date} closes the box and takes your hand.", 0, "decline"]
      ])
    );
  }
  const stoodUp = round !== datesToMarry && Math.random() < standUpChance;
  noShow = stoodUp;
  if (stoodUp) {
    story = [["Stood up 💔", "You wait at {place} for 45 minutes. Your phone finally lights up.\n\nIt’s a notification asking you to rate the parking. {date} never shows.\n\nDate over  ·  0/100"]];
  } else {
    setTrack(themes[person.file] || "datemusic.mp3");
  }
  showPortrait(person, stoodUp);
  showPage();
}
// Reserve the whole paragraph first so the Next button stays in place.
let finishLine = null;
let queuedLine = null;
const segmenter = typeof Intl.Segmenter === "function"
  ? new Intl.Segmenter(undefined, {granularity:"grapheme"}) : null;
function writeLine(line, last) {
  textBox.replaceChildren();
  const letters = [];
  let full = "";
  for (const piece of line.split(/(\{\w+\})/)) {
    const key = piece.slice(1,-1);
    const slot = piece.startsWith("{");
    const value = String(slot ? answers[key] ?? rolled[key] : piece);
    full += value;
    const chars = segmenter ? Array.from(segmenter.segment(value), item => item.segment) : Array.from(value);
    for (const char of chars) {
      const glyph = document.createElement("span");
      glyph.textContent = char;
      if (slot) glyph.className = (key in answers || key === "meal" || key === "plan") ? "answer" : "roll";
      glyph.style.visibility = "hidden";
      glyph.setAttribute("aria-hidden","true");
      letters.push(glyph);
      textBox.append(glyph);
    }
  }
  textBox.setAttribute("aria-label",full);
  let i = 0, timer;
  function reveal() {
    clearTimeout(timer);
    while (i < letters.length) letters[i++].style.visibility = "visible";
    button.textContent = last ? "Spin again!" : "Next ♥";
    finishLine = null;
    if (story[page][2]) offerReplies(story[page][2]);
  }
  if (last || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    reveal();
    return;
  }
  button.textContent = "Show line";
  finishLine = reveal;
  function type() {
    if (i >= letters.length) return reveal();
    const glyph = letters[i++];
    glyph.style.visibility = "visible";
    timer = setTimeout(type, /[.!?…]/.test(glyph.textContent) ? 95 : 22);
  }
  if (switching) queuedLine = type;
  else type();
}
textBox.onclick = () => { if (!switching && finishLine) finishLine(); };
function showPage() {
  button.hidden = false;
  replies.hidden = true;
  const [speaker,line,,spoken] = story[page];
  if (spoken) speak(person);
  else stopVoice();
  const last = page === story.length - 1;
  if (last) setTrack("");
  progress.hidden = false;
  progress.textContent = speaker;
  edit.hidden = !last;
  let display = line;
  if (last && !noShow) {
    const r = record(person);
    if (!credited) {
      if (round === 2 && secondMemory !== null) r.memory = secondMemory;
      r.dates++;
      credited = true;
      saveBook();
    }
    display += r.married ? "\n💍 Married · " + r.dates + " dates together" :
      r.dates >= datesToMarry ? "\nYou can keep dating without getting married." :
      "\n♡ " + r.dates + "/" + datesToMarry + " dates toward marriage";
  }
  writeLine(display, last);
  button.onclick = () => {
    if (switching) return;
    if (finishLine) return finishLine();
    if (story[page][2]) return;
    if (last) newDate();
    else { page++; showPage(); }
  };
  if (last) resultActions();
  if (replies.hidden || last) textBox.focus({preventScroll:true});
  if (!page) game.scrollIntoView({block:"start"});
  else panel.scrollIntoView({block:"nearest"});
}
// Screen transitions. Only the questionnaire and date reveal use these.
let switching = false;
async function transition(openScreen) {
  if (switching) return;
  if (!game.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    openScreen();
    return;
  }
  switching = true;
  const meeting = openScreen === newDate;
  const ceremony = openScreen === weddingScene;
  const curtain = document.createElement("div");
  curtain.setAttribute("aria-hidden", "true");
  curtain.style.cssText = `
    position:fixed; inset:0; z-index:9999; display:grid;
    place-content:center; text-align:center; color:#a51d50;
    background:radial-gradient(circle, #fff6ee, #ffbad1);
    font:bold italic clamp(24px, 5vw, 42px) Georgia, serif;
  `;
  const heart = document.createElement("div");
  heart.textContent = ceremony ? "💍" : meeting ? "♥" : "♡";
  heart.style.cssText = "font:80px Georgia; color:#dc3468; text-shadow:0 4px white";
  curtain.append(heart, ceremony ? "Here comes forever…" : meeting ? "Finding your match…" : "A little about you…");
  document.body.append(curtain);
  const hidden = meeting ? {clipPath:"circle(0% at 50% 50%)"} : {transform:"translateY(100%)"};
  const visible = meeting ? {clipPath:"circle(75% at 50% 50%)"} : {transform:"translateY(0)"};
  try {
    await curtain.animate([hidden, visible], {duration:300, easing:"ease-in-out"}).finished;
    openScreen();
    if (!meeting) game.scrollIntoView({block:"start"});
    await heart.animate([
      {transform:"scale(1)"}, {transform:"scale(1.28)"}, {transform:"scale(1)"}
    ], {duration:300, iterations:meeting ? 2 : 1, easing:"ease-in-out"}).finished;
    const exit = meeting ? {opacity:0} : {transform:"translateY(-100%)"};
    await curtain.animate([visible, exit], {duration:320, easing:"ease-out", fill:"forwards"}).finished;
  } finally {
    curtain.remove();
    switching = false;
    if (meeting) enterStage();
    if (ceremony) speak(person);
    if (queuedLine) { queuedLine(); queuedLine = null; }
  }
}
form.addEventListener("submit", event => {
  event.preventDefault();
  if (switching) return;
  stopCamera();
  notice.textContent = photoURL ? "Portrait ready ♥" : "";
  answers = Object.fromEntries(new FormData(form));
  requested = cast.find(c => c.file === returnTo.value);
  transition(newDate);
});
button.onclick = event => {
  event.preventDefault();
  transition(showQuestions);
};
edit.onclick = () => transition(showQuestions);