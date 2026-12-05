document.addEventListener("DOMContentLoaded", () => {

  // MOBILE MENU

  const menuToggle = document.getElementById("menuToggle");
  const navigation = document.getElementById("navigation");

  if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {
      navigation.classList.toggle("active");
    });

    navigation.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        navigation.classList.remove("active");
      });
    });
  }


  // CURRENT YEAR

  const year = document.getElementById("currentYear");

  if (year) {
    year.textContent = new Date().getFullYear();
  }


  // SCROLL ANIMATIONS

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12
  });

  document.querySelectorAll(".reveal").forEach(element => {
    revealObserver.observe(element);
  });


  // PIXEL ART CAT

  const cat = document.getElementById("cursorCat");

  const touchDevice =
    matchMedia("(hover: none)").matches ||
    navigator.maxTouchPoints > 0;

  if (cat && !touchDevice) {

    let targetX = -200;
    let targetY = -200;
    let x = -200;
    let y = -200;

    let lastMouseX = null;
    let stopTimer = null;
    let animationFrame = null;

    document.addEventListener("mousemove", event => {

      if (lastMouseX !== null) {

        const dx = event.clientX - lastMouseX;

        if (Math.abs(dx) > 1.5) {

          if (dx < 0) {
            cat.classList.add("facing-left");
            cat.classList.remove("facing-right");
          }

          if (dx > 0) {
            cat.classList.add("facing-right");
            cat.classList.remove("facing-left");
          }

          cat.classList.add("running");
        }

      } else {
        cat.classList.add("facing-right");
      }

      lastMouseX = event.clientX;

      targetX = event.clientX - 18;
      targetY = event.clientY - 24;

      cat.classList.add("visible");

      clearTimeout(stopTimer);

      stopTimer = setTimeout(() => {
        cat.classList.remove("running");
      }, 170);

      if (!animationFrame) {
        followMouse();
      }
    });

    document.addEventListener("mouseleave", () => {
      cat.classList.remove("visible", "running");
      lastMouseX = null;
      clearTimeout(stopTimer);

      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
        animationFrame = null;
      }
    });

    function followMouse() {
      x += (targetX - x) * 0.22;
      y += (targetY - y) * 0.22;

      cat.style.transform = `translate3d(${x}px, ${y}px, 0)`;

      if (
        Math.abs(targetX - x) > 0.5 ||
        Math.abs(targetY - y) > 0.5
      ) {
        animationFrame = requestAnimationFrame(followMouse);
      } else {
        animationFrame = null;
      }
    }
  }


  // CLICK SPARKLES

  const sparkleContainer =
    document.getElementById("sparkleContainer");

  document.addEventListener("click", event => {

    if (!sparkleContainer) return;

    const symbols = ["✦", "✧", "♡", "⋆"];

    for (let i = 0; i < 5; i++) {

      const sparkle = document.createElement("span");

      sparkle.className = "click-sparkle";

      sparkle.textContent =
        symbols[Math.floor(Math.random() * symbols.length)];

      sparkle.style.left = `${event.clientX}px`;
      sparkle.style.top = `${event.clientY}px`;

      sparkle.style.setProperty(
        "--move-x",
        `${(Math.random() - 0.5) * 90}px`
      );

      sparkle.style.setProperty(
        "--move-y",
        `${(Math.random() - 0.5) * 90}px`
      );

      sparkleContainer.appendChild(sparkle);

      setTimeout(() => sparkle.remove(), 750);
    }
  });


  // BACKGROUND STARS

  const starSymbols = ["✦", "✧", "⋆", "·"];

  for (let i = 0; i < 20; i++) {

    const star = document.createElement("div");

    star.className = "background-star";

    star.textContent =
      starSymbols[Math.floor(Math.random() * starSymbols.length)];

    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 100}%`;

    star.style.fontSize = `${10 + Math.random() * 13}px`;
    star.style.animationDelay = `${Math.random() * 6}s`;

    document.body.appendChild(star);
  }


  // ==========================================
  // ORIGINAL JAZZ MUSIC – WEB AUDIO API
  // ==========================================

  let audioContext = null;
  let masterGain = null;
  let musicPlaying = false;
  let schedulerTimer = null;
  let nextNoteTime = 0;
  let beat = 0;
  let currentBar = 0;

  const tempo = 112;
  const beatDuration = 60 / tempo;
  const swing = 0.16;

  const chordProgression = [
    {
      chord: [146.83, 174.61, 220.00, 261.63, 329.63],
      bass: [73.42, 110.00, 146.83, 110.00]
    },
    {
      chord: [98.00, 123.47, 146.83, 174.61, 220.00],
      bass: [49.00, 73.42, 98.00, 73.42]
    },
    {
      chord: [130.81, 164.81, 196.00, 246.94, 293.66],
      bass: [65.41, 98.00, 130.81, 98.00]
    },
    {
      chord: [110.00, 138.59, 164.81, 207.65, 261.63],
      bass: [55.00, 82.41, 110.00, 82.41]
    }
  ];

  const melodyNotes = [
    293.66, 349.23, 392.00, 440.00,
    493.88, 440.00, 392.00, 349.23,
    329.63, 392.00, 440.00, 523.25,
    493.88, 440.00, 392.00, 329.63,

    261.63, 329.63, 392.00, 440.00,
    523.25, 493.88, 440.00, 392.00,
    349.23, 392.00, 440.00, 493.88,
    440.00, 392.00, 349.23, 293.66
  ];


  // SOUND GENERATION

  function createTone({
    frequency,
    time,
    duration,
    volume = 0.08,
    type = "sine",
    attack = 0.015,
    release = 0.15,
    filterFrequency = 5000,
    detune = 0
  }) {

    if (!audioContext || !masterGain) return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, time);
    oscillator.detune.setValueAtTime(detune, time);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(filterFrequency, time);

    gain.gain.setValueAtTime(0.0001, time);

    gain.gain.exponentialRampToValueAtTime(
      Math.max(volume, 0.0002),
      time + attack
    );

    gain.gain.setValueAtTime(
      Math.max(volume, 0.0002),
      time + Math.max(attack, duration - release)
    );

    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      time + duration
    );

    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    oscillator.start(time);
    oscillator.stop(time + duration + 0.03);
  }


  // PIANO CHORDS

  function playPianoChord(notes, time) {

    notes.forEach((frequency, index) => {

      createTone({
        frequency,
        time: time + index * 0.018,
        duration: 0.65,
        volume: 0.035,
        type: "triangle",
        attack: 0.008,
        release: 0.45,
        filterFrequency: 3200,
        detune: index % 2 === 0 ? -3 : 3
      });

      createTone({
        frequency: frequency * 2,
        time: time + index * 0.018,
        duration: 0.28,
        volume: 0.008,
        type: "sine",
        attack: 0.005,
        release: 0.2,
        filterFrequency: 4500
      });

    });
  }


  // PIANO MELODY

  function playPianoNote(frequency, time, volume = 0.045) {

    createTone({
      frequency,
      time,
      duration: 0.38,
      volume,
      type: "triangle",
      attack: 0.006,
      release: 0.27,
      filterFrequency: 3800
    });
  }


  // DOUBLE BASS

  function playBass(frequency, time) {

    createTone({
      frequency,
      time,
      duration: 0.42,
      volume: 0.12,
      type: "triangle",
      attack: 0.012,
      release: 0.28,
      filterFrequency: 700
    });

    createTone({
      frequency: frequency * 2,
      time,
      duration: 0.2,
      volume: 0.025,
      type: "sine",
      attack: 0.01,
      release: 0.15,
      filterFrequency: 1200
    });
  }


  // SAXOPHONE-LIKE MELODY

  function playSax(frequency, time, duration = 0.32) {

    createTone({
      frequency,
      time,
      duration,
      volume: 0.035,
      type: "sawtooth",
      attack: 0.055,
      release: 0.13,
      filterFrequency: 1700,
      detune: -5
    });

    createTone({
      frequency: frequency * 2,
      time,
      duration: duration * 0.85,
      volume: 0.009,
      type: "sine",
      attack: 0.06,
      release: 0.12,
      filterFrequency: 2200,
      detune: 4
    });
  }


  // DRUMS – KICK

  function playKick(time) {

    createTone({
      frequency: 95,
      time,
      duration: 0.18,
      volume: 0.16,
      type: "sine",
      attack: 0.004,
      release: 0.14,
      filterFrequency: 180
    });
  }


  // DRUMS – BRUSH

  function playBrush(time, volume = 0.025, duration = 0.12) {

    const sampleCount =
      Math.floor(audioContext.sampleRate * duration);

    const buffer =
      audioContext.createBuffer(
        1,
        sampleCount,
        audioContext.sampleRate
      );

    const data = buffer.getChannelData(0);

    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = audioContext.createBufferSource();
    const filter = audioContext.createBiquadFilter();
    const gain = audioContext.createGain();

    source.buffer = buffer;

    filter.type = "bandpass";
    filter.frequency.value = 3500;
    filter.Q.value = 0.7;

    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      time + duration
    );

    source.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    source.start(time);
  }


  // DRUMS – HI-HAT

  function playHiHat(time) {
    playBrush(time, 0.012, 0.055);
  }


  // BEAT SCHEDULING

  function scheduleBeat(time, beatNumber, barNumber) {

    const chordIndex = barNumber % chordProgression.length;
    const chordData = chordProgression[chordIndex];

    const beatInBar = beatNumber % 4;

    if (beatInBar === 0) {
      playPianoChord(chordData.chord, time);
    }

    if (beatInBar === 2) {
      playPianoChord(chordData.chord.slice(1), time);
    }

    playBass(chordData.bass[beatInBar], time);

    if (beatInBar === 0 || beatInBar === 2) {
      playKick(time);
    }

    if (beatInBar === 1 || beatInBar === 3) {
      playBrush(time, 0.028, 0.15);
    }

    playHiHat(time + 0.025);

    const melodyPosition = (barNumber * 4 + beatNumber) % 32;

    if (
      melodyPosition === 2 ||
      melodyPosition === 5 ||
      melodyPosition === 7 ||
      melodyPosition === 10 ||
      melodyPosition === 13 ||
      melodyPosition === 15 ||
      melodyPosition === 18 ||
      melodyPosition === 21 ||
      melodyPosition === 23 ||
      melodyPosition === 26 ||
      melodyPosition === 29
    ) {

      const noteIndex =
        (melodyPosition + barNumber * 3) % melodyNotes.length;

      const note = melodyNotes[noteIndex];

      const noteDuration =
        melodyPosition % 2 === 0 ? 0.42 : 0.27;

      playSax(note, time, noteDuration);
    }

    if (beatInBar === 3 && barNumber % 2 === 0) {

      const extraNote =
        melodyNotes[(barNumber * 2) % melodyNotes.length];

      playPianoNote(
        extraNote * 2,
        time + beatDuration * 0.35,
        0.025
      );
    }
  }


  // MUSIC SCHEDULER

  function scheduler() {

    if (!musicPlaying || !audioContext) return;

    const lookAhead = 0.12;

    while (
      nextNoteTime <
      audioContext.currentTime + lookAhead
    ) {

      const beatPosition = beat % 4;

      const swingOffset =
        beatPosition % 2 === 1
          ? beatDuration * swing
          : 0;

      scheduleBeat(
        nextNoteTime + swingOffset,
        beatPosition,
        currentBar
      );

      nextNoteTime += beatDuration;
      beat++;

      if (beat % 4 === 0) {
        currentBar++;
      }
    }
  }


  // MUSIC BUTTONS

  const musicButtons = [
    document.getElementById("musicButton"),
    document.getElementById("footerMusicButton")
  ];

  function updateMusicButtons() {

    musicButtons.forEach(button => {

      if (!button) return;

      button.textContent = musicPlaying
        ? "♫ Jazz: ON"
        : "♫ Jazz: OFF";

      button.classList.toggle("playing", musicPlaying);

      button.setAttribute(
        "aria-pressed",
        String(musicPlaying)
      );
    });
  }


  // START OR STOP MUSIC

  async function toggleMusic() {

    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) {
      alert("Your browser does not support the Web Audio API.");
      return;
    }

    if (!audioContext) {

      audioContext = new AudioContextClass();

      masterGain = audioContext.createGain();
      masterGain.gain.value = 0.55;
      masterGain.connect(audioContext.destination);
    }

    if (audioContext.state === "suspended") {
      await audioContext.resume();
    }

    if (musicPlaying) {

      musicPlaying = false;

      clearInterval(schedulerTimer);
      schedulerTimer = null;

      masterGain.gain.setTargetAtTime(
        0.0001,
        audioContext.currentTime,
        0.08
      );

      setTimeout(() => {

        if (!musicPlaying && masterGain) {
          masterGain.gain.setTargetAtTime(
            0.55,
            audioContext.currentTime,
            0.05
          );
        }

      }, 250);

    } else {

      musicPlaying = true;

      nextNoteTime = audioContext.currentTime + 0.08;

      scheduler();

      schedulerTimer = setInterval(scheduler, 25);
    }

    updateMusicButtons();
  }


  musicButtons.forEach(button => {

    if (button) {
      button.addEventListener("click", toggleMusic);
    }

  });

  updateMusicButtons();


  // CHECK ROBOT IMAGE

  const robotImage = document.querySelector(".hero-robot");

  if (robotImage) {

    robotImage.addEventListener("error", () => {

      console.error(
        "LUMI_robot.webp could not be found. Check your project folder."
      );

    });
  }

});