const heartField = document.getElementById("heartField");
const revealItems = document.querySelectorAll(".reveal");
const surpriseBtn = document.getElementById("surpriseBtn");
const surpriseModal = document.getElementById("surpriseModal");
const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const finalCopy = document.getElementById("finalCopy");
const proposalActions = document.getElementById("proposalActions");
const musicToggle = document.getElementById("musicToggle");
const ctaScroll = document.querySelector(".cta-scroll");

let audioContext;
let masterGain;
let musicTimer;
let musicIsPlaying = true;
let noDodgeCount = 0;
let noButtonPlaced = false;

// Reveal sections gracefully as they enter the viewport.
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  },
  { threshold: 0.18 }
);

revealItems.forEach((item) => observer.observe(item));

function createFloatingHearts() {
  const heart = document.createElement("span");
  heart.className = "float-heart";
  heart.textContent = Math.random() > 0.5 ? "❤" : "💗";
  heart.style.left = `${Math.random() * 100}vw`;
  heart.style.fontSize = `${14 + Math.random() * 24}px`;
  heart.style.animationDuration = `${7 + Math.random() * 8}s`;
  heart.style.opacity = `${0.35 + Math.random() * 0.55}`;
  heartField.appendChild(heart);

  window.setTimeout(() => heart.remove(), 15000);
}

function startHeartStream() {
  for (let i = 0; i < 18; i += 1) {
    window.setTimeout(createFloatingHearts, i * 280);
  }
  window.setInterval(createFloatingHearts, 620);
}

function ensureMusicStarted() {
  if (audioContext && audioContext.state !== "closed") {
    return;
  }

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    return;
  }

  audioContext = new AudioContextClass();
  masterGain = audioContext.createGain();
  masterGain.gain.value = 0.045;
  masterGain.connect(audioContext.destination);

  const chordProgression = [
    [261.63, 329.63, 392.0],
    [220.0, 277.18, 329.63],
    [196.0, 246.94, 293.66],
    [174.61, 220.0, 261.63]
  ];

  const melody = [
    392.0, 440.0, 493.88, 523.25,
    493.88, 440.0, 392.0, 349.23
  ];

  const playChord = (frequencies, startTime, duration) => {
    frequencies.forEach((frequency) => {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      const filter = audioContext.createBiquadFilter();

      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      filter.type = "lowpass";
      filter.frequency.value = 1400;

      gainNode.gain.setValueAtTime(0.0001, startTime);
      gainNode.gain.exponentialRampToValueAtTime(0.28, startTime + 0.18);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      oscillator.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(masterGain);

      oscillator.start(startTime);
      oscillator.stop(startTime + duration + 0.05);
    });
  };

  const playMelodyNote = (frequency, startTime, duration) => {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.type = "triangle";
    oscillator.frequency.value = frequency;

    gainNode.gain.setValueAtTime(0.0001, startTime);
    gainNode.gain.exponentialRampToValueAtTime(0.12, startTime + 0.08);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    oscillator.connect(gainNode);
    gainNode.connect(masterGain);

    oscillator.start(startTime);
    oscillator.stop(startTime + duration + 0.05);
  };

  const scheduleLoop = () => {
    if (!audioContext || audioContext.state === "closed") {
      return;
    }

    const now = audioContext.currentTime + 0.05;
    const barLength = 2.8;

    chordProgression.forEach((chord, index) => {
      playChord(chord, now + index * barLength, barLength + 0.2);
    });

    melody.forEach((note, index) => {
      playMelodyNote(note, now + index * 0.7, 0.65);
    });
  };

  scheduleLoop();
  musicTimer = window.setInterval(scheduleLoop, 11200);
}

function resumeMusicOnInteraction() {
  if (audioContext && audioContext.state === "suspended") {
    audioContext.resume();
  }
  ensureMusicStarted();
}

function openModal() {
  surpriseModal.classList.add("open");
  surpriseModal.setAttribute("aria-hidden", "false");
  resumeMusicOnInteraction();
}

function closeModal() {
  surpriseModal.classList.remove("open");
  surpriseModal.setAttribute("aria-hidden", "true");
}

function moveNoButton() {
  const container = proposalActions.getBoundingClientRect();
  const button = noBtn.getBoundingClientRect();

  const maxX = Math.max(0, container.width - button.width);
  const maxY = Math.max(0, 110);
  const nextX = Math.min(maxX, 24 + Math.random() * maxX * 0.9);
  const nextY = Math.min(maxY, Math.random() * maxY);

  noBtn.classList.add("no-transition");
  noBtn.style.position = "absolute";
  noBtn.style.left = `${nextX}px`;
  noBtn.style.top = `${nextY}px`;
  noBtn.style.transform = "none";
  noBtn.style.zIndex = String(10 + noDodgeCount);

  requestAnimationFrame(() => {
    noBtn.classList.remove("no-transition");
  });
}

function placeNoButton() {
  if (noButtonPlaced) {
    return;
  }

  noButtonPlaced = true;
  noBtn.style.position = "absolute";
  noBtn.style.right = "24px";
  noBtn.style.top = "0px";
  noBtn.style.transform = "none";
}

function toggleMusic() {
  if (!audioContext) {
    ensureMusicStarted();
  }

  if (!audioContext) {
    return;
  }

  if (audioContext.state === "running") {
    audioContext.suspend();
    musicToggle.textContent = "Music Off";
    musicToggle.setAttribute("aria-pressed", "false");
    musicIsPlaying = false;
  } else {
    audioContext.resume();
    musicToggle.textContent = "Music On";
    musicToggle.setAttribute("aria-pressed", "true");
    musicIsPlaying = true;
  }
}

ctaScroll?.addEventListener("click", () => {
  resumeMusicOnInteraction();
});

surpriseBtn.addEventListener("click", () => {
  openModal();
});

surpriseModal.addEventListener("click", (event) => {
  if (event.target.hasAttribute("data-close-modal")) {
    closeModal();
  }
});

yesBtn.addEventListener("click", () => {
  finalCopy.textContent = "You made me the happiest person! ❤️";
  yesBtn.textContent = "You Said YES 💞";
  yesBtn.disabled = true;
  yesBtn.style.cursor = "default";
  resumeMusicOnInteraction();
});

noBtn.addEventListener("mouseenter", () => {
  placeNoButton();
  moveNoButton();
  noDodgeCount += 1;
  resumeMusicOnInteraction();
});

noBtn.addEventListener("click", () => {
  placeNoButton();
  moveNoButton();
  noDodgeCount += 1;
});

noBtn.addEventListener("touchstart", (event) => {
  event.preventDefault();
  placeNoButton();
  moveNoButton();
  noDodgeCount += 1;
}, { passive: false });

musicToggle.addEventListener("click", toggleMusic);

window.addEventListener("pointerdown", resumeMusicOnInteraction, { once: true });
window.addEventListener("keydown", resumeMusicOnInteraction, { once: true });

window.addEventListener("load", () => {
  startHeartStream();
  ensureMusicStarted();
  placeNoButton();
});

window.addEventListener("resize", () => {
  if (noButtonPlaced) {
    moveNoButton();
  }
});

// Keep the surprise modal accessible via Escape.
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModal();
  }
});
