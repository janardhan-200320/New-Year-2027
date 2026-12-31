"use strict";

// Add image filenames from ../images here; the gallery is generated from this list.
const photos = [
  "DSC_0333.JPG",
  "IMG-20260121-WA0350.jpg",
  "IMG-20260702-WA0047.jpg",
  "IMG-20260702-WA0066.jpg",
  "IMG-20260721-WA0001.jpg",
  "IMG-20260721-WA0012.jpg",
  "IMG_20250715_160400.jpg",
  "IMG_20251211_202823.jpg",
  "WhatsApp Image 2026-12-31 at 18.16.45.jpeg",
  "WhatsApp Image 2026-12-31 at 18.16.47.jpeg",
  "WhatsApp Image 2026-12-31 at 18.16.48 (1).jpeg",
  "WhatsApp Image 2026-12-31 at 18.16.48 (2).jpeg",
  "WhatsApp Image 2026-12-31 at 18.16.48.jpeg",
  "WhatsApp Image 2026-12-31 at 18.16.49 (1).jpeg",
  "WhatsApp Image 2026-12-31 at 18.16.49 (2).jpeg",
  "WhatsApp Image 2026-12-31 at 18.16.49 (3).jpeg",
  "WhatsApp Image 2026-12-31 at 18.16.49.jpeg",
  "WhatsApp Image 2026-12-31 at 18.16.51.jpeg",
  "WhatsApp Image 2026-12-31 at 18.16.52.jpeg"
];

const messages = [
  "Every moment with you becomes a beautiful memory.",
  "You are my favourite notification, my favourite person, and my favourite part of every day.",
  "Another year is coming, but my favourite thing will always be you.",
  "Thank you for making my world more beautiful."
];

const letter = `My Love,

As we step into another beautiful year, I just want you to know how special you are to me.

Every smile, every little moment, every memory we create means more than words can explain.

I don't know what the coming year has planned for us, but I know one thing: I want to make more beautiful memories with you.

Thank you for being you.

Happy New Year, my favourite person. ❤️

Forever yours.`;

// Audio filenames are read from ../Audio.
const tracks = [
  { title: "Phir Kabhi", filename: "Phir Kabhi M.s. Dhoni The Untold Story 320 Kbps.mp3" },
  { title: "Jab Tak", filename: "M.S._Dhoni_-_The_Untold_Story-_Armaan_Malik_-_Jab_Tak_Songs_(mp3.pm).mp3" }
];

const imageCaptions = [
  "A favorite moment", "A day worth keeping", "My favorite view", "Just us",
  "A little bit of magic", "The best kind of day", "My person", "One for the memory book",
  "A moment I love", "Our kind of happy", "A favorite frame", "The two of us",
  "A day with you", "More of this, please", "A little forever", "Our story",
  "My favorite place", "One more beautiful memory", "Always you"
];

const audio = document.getElementById("audio");
const musicPlayer = document.querySelector(".music-player");
const musicPlay = document.getElementById("music-play");
const musicMute = document.getElementById("music-mute");
const musicTrack = document.getElementById("music-track");
const progressFill = document.getElementById("music-progress");
const photoGrid = document.getElementById("photo-grid");
const photoCount = document.getElementById("photo-count");
const viewer = document.getElementById("photo-viewer");
const viewerImage = document.getElementById("viewer-image");
const viewerCaption = document.getElementById("viewer-caption");
const letterPaper = document.getElementById("letter-paper");
const letterText = document.getElementById("letter-text");
const sceneProgress = document.getElementById("scroll-progress");
const sceneCount = document.getElementById("scene-count");
const sceneTitle = document.getElementById("scene-title");
const scenePrevious = document.getElementById("scene-prev");
const sceneNext = document.getElementById("scene-next");
const autoplayButton = document.getElementById("reel-autoplay");
const storyScenes = Array.from(document.querySelectorAll("main > section"));
const sceneTitles = [
  "A little surprise", "Our year", "Our memories", "A favorite frame",
  "The little things", "My person", "What I adore", "Our new year",
  "My wish", "A letter for you", "One more thing", "Always you"
];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const typewriterStates = new WeakMap();
let activePhoto = 0;
let activeSceneIndex = 0;
let activeTrackIndex = 0;
let openerCard = null;
let audioStarted = false;
let autoplayActive = false;
let sceneTransitioning = false;
let autoplayTimer = 0;
let galleryCycleTimer = 0;
let sceneActionTimer = 0;
let transitionTimer = 0;
let climaxTimer = 0;
let fireworksActive = false;
let fireworksFrame = 0;
let fireworksInterval = 0;
let fireworksStop = 0;
let fireworksResize = null;
let fireworkSoundTimer = 0;
let fireworkAudioContext = null;
let fireworkNoiseBuffer = null;
let touchStart = null;

storyScenes.forEach((scene, index) => {
  scene.classList.add("reel-scene");
  scene.classList.toggle("is-active", index === 0);
  scene.hidden = index !== 0;
  scene.tabIndex = -1;
  scene.setAttribute("aria-label", sceneTitles[index] || "A little more of us");
  scene.setAttribute("aria-hidden", String(index !== 0));
});

function renderGallery() {
  const fragment = document.createDocumentFragment();
  photos.forEach((filename, index) => {
    const caption = imageCaptions[index] || "A memory together";
    const button = document.createElement("button");
    button.className = `photo-card${index === 0 ? " is-current" : ""}`;
    button.type = "button";
    button.dataset.photoIndex = String(index);
    button.setAttribute("aria-label", `Open photo ${index + 1}: ${caption}`);
    button.setAttribute("aria-hidden", String(index !== 0));
    button.tabIndex = index === 0 ? 0 : -1;

    const image = document.createElement("img");
    image.src = `../images/${encodeURIComponent(filename)}`;
    image.alt = caption;
    image.loading = "lazy";

    const label = document.createElement("span");
    label.textContent = `${String(index + 1).padStart(2, "0")}  /  ${caption}`;
    button.append(image, label);
    button.addEventListener("click", () => openViewer(index, button));
    fragment.append(button);
  });
  photoGrid.append(fragment);
  updatePhotoControls();
}

function encodeAssetPath(path) {
  return path.split("/").map(encodeURIComponent).join("/");
}

function setTrack(trackIndex, resumePlayback = audioStarted && !audio.paused) {
  const track = tracks[trackIndex];
  if (!track) return;
  activeTrackIndex = trackIndex;
  musicTrack.textContent = track.title;
  audio.loop = trackIndex === 1;
  audio.src = encodeAssetPath(`../Audio/${track.filename}`);
  audio.load();
  if (resumePlayback) playAudio();
}

function playAudio() {
  const playRequest = audio.play();
  if (!playRequest || typeof playRequest.then !== "function") return;
  playRequest.then(() => {
    audioStarted = true;
    musicPlayer.classList.add("is-playing");
    musicPlay.setAttribute("aria-label", "Pause music");
    musicPlay.querySelector(".play-icon").textContent = "Ⅱ";
    musicPlay.title = "Pause music";
  }).catch(() => {
    musicPlayer.classList.remove("is-playing");
    musicPlay.setAttribute("aria-label", "Play music");
    musicPlay.title = "Music could not start. Press to try again.";
  });
}

function startMusic() {
  audioStarted = true;
  prepareFireworkAudio();
  playAudio();
}

function toggleAudio() {
  if (audio.paused) startMusic();
  else audio.pause();
}

function selectPhoto(index) {
  activePhoto = (index + photos.length) % photos.length;
  photoGrid.querySelectorAll(".photo-card").forEach((card, cardIndex) => {
    const selected = cardIndex === activePhoto;
    card.classList.toggle("is-current", selected);
    card.setAttribute("aria-hidden", String(!selected));
    card.tabIndex = selected ? 0 : -1;
  });
  updatePhotoControls();
}

function updatePhotoControls() {
  if (photoCount) photoCount.textContent = `${String(activePhoto + 1).padStart(2, "0")} / ${photos.length}`;
}

function openViewer(index, card) {
  activePhoto = index;
  openerCard = card || document.activeElement;
  const caption = imageCaptions[activePhoto] || "A memory together";
  viewerImage.src = `../images/${encodeAssetPath(photos[activePhoto])}`;
  viewerImage.alt = caption;
  viewerCaption.textContent = `${String(activePhoto + 1).padStart(2, "0")} / ${photos.length} — ${caption}`;
  viewer.classList.add("is-open");
  viewer.setAttribute("aria-hidden", "false");
  document.body.classList.add("viewer-open");
  document.getElementById("viewer-close").focus();
}

function moveViewer(direction) {
  openViewer((activePhoto + direction + photos.length) % photos.length, openerCard);
}

function closeViewer() {
  if (!viewer.classList.contains("is-open")) return;
  viewer.classList.remove("is-open");
  viewer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("viewer-open");
  if (openerCard && typeof openerCard.focus === "function") openerCard.focus();
}

function typeText(element, text, delay, onComplete) {
  if (element.dataset.typed === "true") return;
  const state = { cancelled: false, timer: 0 };
  typewriterStates.set(element, state);
  element.dataset.typed = "true";
  const characters = Array.from(text);
  element.textContent = "";
  element.classList.add("is-typing");
  if (reducedMotion) {
    element.textContent = text;
    element.classList.remove("is-typing");
    typewriterStates.delete(element);
    if (onComplete) onComplete();
    return;
  }
  let index = 0;
  const writeNext = () => {
    if (state.cancelled) return;
    if (index >= characters.length) {
      element.classList.remove("is-typing");
      typewriterStates.delete(element);
      if (onComplete) onComplete();
      return;
    }
    element.textContent += characters[index];
    index += 1;
    state.timer = window.setTimeout(writeNext, delay);
  };
  writeNext();
}

function cancelTypewriter(element) {
  const state = typewriterStates.get(element);
  if (state) {
    state.cancelled = true;
    window.clearTimeout(state.timer);
    typewriterStates.delete(element);
  }
  element.classList.remove("is-typing");
}

function openLetter() {
  const envelope = document.getElementById("open-letter");
  const opening = !envelope.classList.contains("is-open");
  envelope.classList.toggle("is-open", opening);
  envelope.setAttribute("aria-expanded", String(opening));
  letterPaper.classList.toggle("is-visible", opening);
  document.body.classList.toggle("letter-open", opening);
  if (opening) typeText(letterText, letter, 17);
  else {
    cancelTypewriter(letterText);
    letterText.textContent = "";
    letterText.dataset.typed = "";
  }
}

function updateNavigation() {
  sceneCount.textContent = `${String(activeSceneIndex + 1).padStart(2, "0")} / ${String(storyScenes.length).padStart(2, "0")}`;
  sceneTitle.textContent = sceneTitles[activeSceneIndex] || "A little more of us";
  sceneProgress.style.width = `${storyScenes.length > 1 ? activeSceneIndex / (storyScenes.length - 1) * 100 : 0}%`;
  scenePrevious.disabled = activeSceneIndex === 0 || sceneTransitioning;
  sceneNext.disabled = activeSceneIndex === storyScenes.length - 1 || sceneTransitioning;
  sceneNext.querySelector("span").textContent = "Continue";
  autoplayButton.setAttribute("aria-pressed", String(autoplayActive));
  autoplayButton.classList.toggle("is-playing", autoplayActive);
  autoplayButton.querySelector(".reel-autoplay-label").textContent = autoplayActive ? "Pause film" : "Play film";
  autoplayButton.querySelector(".reel-autoplay-icon").textContent = autoplayActive ? "Ⅱ" : "▶";
  sceneNext.hidden = activeSceneIndex === storyScenes.length - 1;
}

function getSceneDuration(index) {
  const scene = storyScenes[index];
  if (scene.id === "memories") return photos.length * 1700 + 1000;
  if (scene.id === "new-year") return 14500;
  if (scene.id === "letter") return 18000;
  return 7600;
}

function schedulePhotoCycle(sceneIndex) {
  window.clearTimeout(galleryCycleTimer);
  if (!autoplayActive || storyScenes[sceneIndex].id !== "memories") return;
  galleryCycleTimer = window.setTimeout(() => {
    if (!autoplayActive || activeSceneIndex !== sceneIndex) return;
    selectPhoto(activePhoto + 1);
    schedulePhotoCycle(sceneIndex);
  }, 1700);
}

function scheduleAutoplay(index) {
  window.clearTimeout(autoplayTimer);
  if (!autoplayActive) return;
  if (index === storyScenes.length - 1) {
    autoplayActive = false;
    updateNavigation();
    return;
  }
  autoplayTimer = window.setTimeout(() => {
    if (!autoplayActive || activeSceneIndex !== index) return;
    goToScene(index + 1);
  }, getSceneDuration(index));
}

function goToScene(targetIndex) {
  if (sceneTransitioning || targetIndex < 0 || targetIndex >= storyScenes.length || targetIndex === activeSceneIndex) return;
  window.clearTimeout(autoplayTimer);
  window.clearTimeout(sceneActionTimer);
  window.clearTimeout(galleryCycleTimer);
  window.clearTimeout(climaxTimer);

  const previous = storyScenes[activeSceneIndex];
  const next = storyScenes[targetIndex];
  const direction = targetIndex > activeSceneIndex ? "forward" : "back";
  if (previous.id === "new-year") resetFireworks();
  if (previous.id === "letter") document.body.classList.remove("letter-open");

  next.hidden = false;
  next.setAttribute("aria-hidden", "false");
  next.focus({ preventScroll: true });
  previous.classList.remove("is-active");
  previous.classList.add(`scene-leave-${direction}`);
  previous.setAttribute("aria-hidden", "true");
  next.classList.add("is-active", `scene-enter-${direction}`);
  next.querySelectorAll(".reveal").forEach((element) => element.classList.add("is-visible"));
  activeSceneIndex = targetIndex;
  sceneTransitioning = true;
  updateNavigation();

  if (next.matches(".quote-scene")) {
    const heading = next.querySelector("h2[data-message-index]");
    if (heading) typeText(heading, messages[Number(heading.dataset.messageIndex)], 39);
  }
  if (next.id === "new-year") {
    climaxTimer = window.setTimeout(startFireworks, reducedMotion ? 0 : 550);
  }
  if (next.id === "letter" && autoplayActive) {
    sceneActionTimer = window.setTimeout(openLetter, 1100);
  }
  if (autoplayActive) {
    scheduleAutoplay(targetIndex);
    schedulePhotoCycle(targetIndex);
  }

  transitionTimer = window.setTimeout(() => {
    previous.hidden = true;
    previous.classList.remove(`scene-leave-${direction}`);
    next.classList.remove(`scene-enter-${direction}`);
    sceneTransitioning = false;
    updateNavigation();
  }, reducedMotion ? 0 : 1050);
}

function toggleAutoplay() {
  autoplayActive = !autoplayActive;
  window.clearTimeout(autoplayTimer);
  window.clearTimeout(galleryCycleTimer);
  updateNavigation();
  if (!autoplayActive) return;
  if (activeSceneIndex === 0) {
    startMusic();
    goToScene(1);
  } else {
    scheduleAutoplay(activeSceneIndex);
    schedulePhotoCycle(activeSceneIndex);
  }
}

function beginStory() {
  if (activeSceneIndex !== 0) return;
  startMusic();
  addHeart(50, window.innerHeight * .74);
  goToScene(1);
}

function addHeart(x, y, musicBurst = false) {
  const heart = document.createElement("span");
  heart.className = `ambient-heart${musicBurst ? " music-heart" : ""}`;
  heart.textContent = Math.random() > .5 ? "♡" : "♥";
  heart.style.left = `${x ?? Math.random() * 100}vw`;
  heart.style.bottom = y ? `${Math.max(0, window.innerHeight - y)}px` : "-30px";
  heart.style.fontSize = `${10 + Math.random() * 15}px`;
  heart.style.setProperty("--drift", `${Math.round(Math.random() * (musicBurst ? 250 : 90) - (musicBurst ? 125 : 45))}px`);
  if (musicBurst) {
    const colors = ["#ff94ad", "#e9c27d", "#ffdce5", "#d982a1"];
    heart.style.setProperty("--heart-color", colors[Math.floor(Math.random() * colors.length)]);
  }
  heart.style.animationDuration = `${musicBurst ? 6.5 : 5 + Math.random() * 4}s`;
  document.getElementById("ambient").append(heart);
  window.setTimeout(() => heart.remove(), 9500);
}

function spreadMusicHearts() {
  for (let index = 0; index < 26; index += 1) {
    const x = 5 + Math.random() * 90;
    const y = window.innerHeight * (.12 + Math.random() * .78);
    addHeart(x, y, true);
  }
}

function createSparkles() {
  const field = document.getElementById("sparkle-field");
  for (let index = 0; index < 54; index += 1) {
    const sparkle = document.createElement("i");
    sparkle.className = "sparkle";
    sparkle.style.left = `${Math.random() * 100}%`;
    sparkle.style.top = `${Math.random() * 100}%`;
    sparkle.style.animationDelay = `${Math.random() * 3}s`;
    sparkle.style.animationDuration = `${1.5 + Math.random() * 2.5}s`;
    field.append(sparkle);
  }
}

function prepareFireworkAudio() {
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) return;
  if (!fireworkAudioContext) fireworkAudioContext = new AudioContextConstructor();
  if (fireworkAudioContext.state === "suspended") {
    fireworkAudioContext.resume().catch((error) => {
      console.warn("Firework sound could not be enabled.", error);
    });
  }
}

function playFirecrackerBurst() {
  if (!fireworkAudioContext || fireworkAudioContext.state !== "running") return;
  const context = fireworkAudioContext;
  const now = context.currentTime;
  const master = context.createGain();
  master.gain.value = 0.42;
  master.connect(context.destination);

  if (!fireworkNoiseBuffer) {
    fireworkNoiseBuffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const samples = fireworkNoiseBuffer.getChannelData(0);
    for (let index = 0; index < samples.length; index += 1) {
      samples[index] = Math.random() * 2 - 1;
    }
  }

  for (let index = 0; index < 13; index += 1) {
    const popTime = now + index * (0.075 + Math.random() * 0.035);
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = fireworkNoiseBuffer;
    filter.type = "bandpass";
    filter.frequency.value = 850 + Math.random() * 2200;
    filter.Q.value = 0.7;
    gain.gain.setValueAtTime(0.16 + Math.random() * 0.08, popTime);
    gain.gain.exponentialRampToValueAtTime(0.001, popTime + 0.09);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(popTime);
    source.stop(popTime + 0.1);
  }

  const boom = context.createOscillator();
  const boomGain = context.createGain();
  boom.type = "sine";
  boom.frequency.setValueAtTime(115, now);
  boom.frequency.exponentialRampToValueAtTime(42, now + 0.28);
  boomGain.gain.setValueAtTime(0.18, now);
  boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
  boom.connect(boomGain);
  boomGain.connect(master);
  boom.start(now);
  boom.stop(now + 0.31);
  window.setTimeout(() => master.disconnect(), 1900);
}

function startFireworks() {
  if (fireworksActive) return;
  fireworksActive = true;
  playFirecrackerBurst();
  fireworkSoundTimer = window.setTimeout(playFirecrackerBurst, 3700);
  if (reducedMotion) {
    fireworksActive = false;
    return;
  }

  const canvas = document.getElementById("fireworks");
  const context = canvas.getContext("2d");
  if (!context) {
    fireworksActive = false;
    return;
  }
  let particles = [];

  fireworksResize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * ratio;
    canvas.height = window.innerHeight * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  };
  fireworksResize();
  window.addEventListener("resize", fireworksResize);

  const burst = (x, y) => {
    const hue = [8, 24, 42, 330][Math.floor(Math.random() * 4)];
    const particleCount = window.innerWidth < 600 ? 58 : 92;
    for (let index = 0; index < particleCount; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const confetti = index % 4 === 0;
      const speed = 1 + Math.random() * (confetti ? 4.4 : 3.6);
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: confetti ? .009 + Math.random() * .008 : .012 + Math.random() * .016,
        color: `hsla(${hue + Math.random() * 18}, 82%, ${65 + Math.random() * 20}%,`,
        size: confetti ? 2 + Math.random() * 2.5 : 1.2 + Math.random() * 1.5,
        confetti,
        rotation: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.16
      });
    }
  };

  const salvo = () => {
    const burstCount = window.innerWidth < 600 ? 3 : 4;
    for (let index = 0; index < burstCount; index += 1) {
      const x = window.innerWidth * (0.1 + Math.random() * 0.8);
      const y = window.innerHeight * (0.13 + Math.random() * 0.5);
      burst(x, y);
    }
  };

  const animate = () => {
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles = particles.filter((particle) => particle.life > 0);
    particles.forEach((particle) => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += .025;
      particle.rotation += particle.spin;
      particle.life -= particle.decay;
      context.fillStyle = `${particle.color}${Math.max(0, particle.life)})`;
      context.beginPath();
      if (particle.confetti) {
        context.save();
        context.translate(particle.x, particle.y);
        context.rotate(particle.rotation);
        context.globalAlpha = Math.max(0, particle.life);
        context.fillRect(-particle.size, -particle.size / 2, particle.size * 2, particle.size);
        context.restore();
      } else {
        context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        context.fill();
      }
    });
    if (fireworksActive || particles.length) fireworksFrame = window.requestAnimationFrame(animate);
    else context.clearRect(0, 0, canvas.width, canvas.height);
  };
  salvo();
  fireworksInterval = window.setInterval(salvo, 850);
  fireworksStop = window.setTimeout(() => {
    window.clearInterval(fireworksInterval);
    fireworksActive = false;
    if (fireworksResize) window.removeEventListener("resize", fireworksResize);
    fireworksResize = null;
  }, 7200);
  if (!fireworksFrame) animate();
}

function resetFireworks() {
  window.clearInterval(fireworksInterval);
  window.clearTimeout(fireworksStop);
  window.clearTimeout(fireworkSoundTimer);
  window.clearTimeout(climaxTimer);
  window.cancelAnimationFrame(fireworksFrame);
  if (fireworksResize) window.removeEventListener("resize", fireworksResize);
  fireworksResize = null;
  fireworksActive = false;
  fireworksFrame = 0;
  const canvas = document.getElementById("fireworks");
  const context = canvas.getContext("2d");
  if (context) context.clearRect(0, 0, canvas.width, canvas.height);
}

function updateProgress() {
  if (audio.duration) progressFill.style.width = `${(audio.currentTime / audio.duration) * 100}%`;
}

function resetStory() {
  autoplayActive = false;
  window.clearTimeout(autoplayTimer);
  window.clearTimeout(galleryCycleTimer);
  window.clearTimeout(sceneActionTimer);
  window.clearTimeout(transitionTimer);
  sceneTransitioning = false;
  document.getElementById("open-letter").classList.remove("is-open");
  document.getElementById("open-letter").setAttribute("aria-expanded", "false");
  document.body.classList.remove("letter-open");
  letterPaper.classList.remove("is-visible");
  cancelTypewriter(letterText);
  letterText.textContent = "";
  letterText.dataset.typed = "";
  document.querySelectorAll(".quote-content h2[data-message-index]").forEach((heading) => {
    cancelTypewriter(heading);
    heading.textContent = "";
    heading.dataset.typed = "";
  });
  resetFireworks();
  updateNavigation();
  goToScene(0);
}

function handleSceneStep(direction) {
  if (activeSceneIndex === 0 && direction > 0) beginStory();
  else goToScene(activeSceneIndex + direction);
}

function handleTouchStart(event) {
  if (event.touches.length !== 1 || viewer.classList.contains("is-open")) return;
  touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
}

function handleTouchEnd(event) {
  if (!touchStart || viewer.classList.contains("is-open")) return;
  const deltaX = event.changedTouches[0].clientX - touchStart.x;
  const deltaY = event.changedTouches[0].clientY - touchStart.y;
  touchStart = null;
  if (Math.abs(deltaX) < 55 || Math.abs(deltaX) < Math.abs(deltaY) * 1.25) return;
  if (storyScenes[activeSceneIndex].id === "memories") selectPhoto(activePhoto + (deltaX < 0 ? 1 : -1));
  else handleSceneStep(deltaX < 0 ? 1 : -1);
}

function setLoaderHidden() {
  document.getElementById("loader").classList.add("is-hidden");
}

renderGallery();
createSparkles();
setTrack(0);
updateNavigation();

document.getElementById("open-surprise").addEventListener("click", beginStory);
document.getElementById("hero-next").addEventListener("click", beginStory);
sceneNext.addEventListener("click", () => handleSceneStep(1));
scenePrevious.addEventListener("click", () => handleSceneStep(-1));
autoplayButton.addEventListener("click", toggleAutoplay);
document.getElementById("photo-prev").addEventListener("click", () => selectPhoto(activePhoto - 1));
document.getElementById("photo-next").addEventListener("click", () => selectPhoto(activePhoto + 1));
document.getElementById("open-letter").addEventListener("click", openLetter);
document.getElementById("replay").addEventListener("click", resetStory);
document.getElementById("viewer-close").addEventListener("click", closeViewer);
document.getElementById("viewer-prev").addEventListener("click", () => moveViewer(-1));
document.getElementById("viewer-next").addEventListener("click", () => moveViewer(1));
viewer.addEventListener("click", (event) => {
  if (event.target === viewer) closeViewer();
});
document.querySelector(".wordmark").addEventListener("click", (event) => {
  event.preventDefault();
  if (activeSceneIndex !== 0) goToScene(0);
});
document.querySelector(".sound-toggle").addEventListener("click", (event) => {
  event.preventDefault();
  musicPlay.focus();
  toggleAudio();
});
musicPlay.addEventListener("click", toggleAudio);
musicMute.addEventListener("click", () => {
  audio.muted = !audio.muted;
  musicMute.setAttribute("aria-label", audio.muted ? "Unmute music" : "Mute music");
  musicMute.textContent = audio.muted ? "×" : "♪";
});
audio.addEventListener("play", () => {
  musicPlayer.classList.add("is-playing");
  musicPlay.setAttribute("aria-label", "Pause music");
  musicPlay.querySelector(".play-icon").textContent = "Ⅱ";
  spreadMusicHearts();
});
audio.addEventListener("ended", () => {
  if (activeTrackIndex === 0) setTrack(1, true);
});
audio.addEventListener("pause", () => {
  musicPlayer.classList.remove("is-playing");
  musicPlay.setAttribute("aria-label", "Play music");
  musicPlay.querySelector(".play-icon").textContent = "▶";
});
audio.addEventListener("timeupdate", updateProgress);
audio.addEventListener("durationchange", updateProgress);
audio.addEventListener("error", () => {
  musicPlay.title = "This audio file could not be loaded. Check the Audio folder.";
});
document.addEventListener("keydown", (event) => {
  if (viewer.classList.contains("is-open")) {
    if (event.key === "Escape") closeViewer();
    if (event.key === "ArrowLeft") moveViewer(-1);
    if (event.key === "ArrowRight") moveViewer(1);
    return;
  }
  if (event.target.matches("input, textarea, select")) return;
  if (storyScenes[activeSceneIndex].id === "memories" && event.key === "ArrowRight") {
    selectPhoto(activePhoto + 1);
    return;
  }
  if (storyScenes[activeSceneIndex].id === "memories" && event.key === "ArrowLeft") {
    selectPhoto(activePhoto - 1);
    return;
  }
  if (event.key === "ArrowRight") handleSceneStep(1);
  if (event.key === "ArrowLeft") handleSceneStep(-1);
  if (event.key === " " && !event.target.closest("button, a, select, input, textarea")) {
    event.preventDefault();
    handleSceneStep(1);
  }
});
document.querySelector("main").addEventListener("touchstart", handleTouchStart, { passive: true });
document.querySelector("main").addEventListener("touchend", handleTouchEnd, { passive: true });
window.addEventListener("load", () => window.setTimeout(setLoaderHidden, 250));
window.setTimeout(setLoaderHidden, 2400);
window.setInterval(() => {
  if (!document.hidden) addHeart();
}, 3400);
setLoaderHidden();
