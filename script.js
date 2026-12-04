document.addEventListener("DOMContentLoaded", () => {

  // ==========================================
  // BEÁLLÍTÁSOK
  // ==========================================

  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;


  // ==========================================
  // MOBILMENÜ
  // ==========================================

  const menuToggle = document.getElementById("menuToggle");
  const navigation = document.getElementById("navigation");

  if (menuToggle && navigation) {

    menuToggle.addEventListener("click", () => {

      const isOpen = navigation.classList.toggle("active");

      menuToggle.setAttribute("aria-expanded", String(isOpen));

      menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Menü bezárása" : "Menü megnyitása"
      );

      menuToggle.textContent = isOpen ? "✕" : "☰";
    });

    navigation.querySelectorAll("a").forEach(link => {

      link.addEventListener("click", () => {

        navigation.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Menü megnyitása");
        menuToggle.textContent = "☰";

      });

    });

    document.addEventListener("click", event => {

      const clickedInsideMenu =
        navigation.contains(event.target) ||
        menuToggle.contains(event.target);

      if (!clickedInsideMenu) {

        navigation.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Menü megnyitása");
        menuToggle.textContent = "☰";

      }

    });
  }


  // ==========================================
  // AKTUÁLIS ÉV
  // ==========================================

  const year = document.getElementById("currentYear");

  if (year) {
    year.textContent = new Date().getFullYear();
  }


  // ==========================================
  // GÖRGETÉSI ANIMÁCIÓK
  // ==========================================

  const revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && !prefersReducedMotion) {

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

    revealElements.forEach(element => {
      revealObserver.observe(element);
    });

  } else {

    // Régebbi böngészőknél is látható marad a tartalom.
    revealElements.forEach(element => {
      element.classList.add("visible");
    });

  }


  // ==========================================
  // PIXEL ART MACSKA
  // ==========================================

  const cat = document.getElementById("cursorCat");

  const touchDevice =
    (window.matchMedia &&
      window.matchMedia("(hover: none)").matches) ||
    navigator.maxTouchPoints > 0;

  if (cat && !touchDevice && !prefersReducedMotion) {

    let targetX = -200;
    let targetY = -200;

    let x = -200;
    let y = -200;

    let lastMouseX = null;
    let stopTimer = null;
    let animationFrame = null;

    let mouseIsInside = true;

    document.addEventListener("mousemove", event => {

      mouseIsInside = true;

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

    });


    document.addEventListener("mouseleave", () => {

      mouseIsInside = false;

      cat.classList.remove("visible", "running");

      lastMouseX = null;

      clearTimeout(stopTimer);

    });


    function followMouse() {

      if (!mouseIsInside || document.hidden) {
        animationFrame = null;
        return;
      }

      x += (targetX - x) * 0.22;
      y += (targetY - y) * 0.22;

      cat.style.transform =
        `translate3d(${x}px, ${y}px, 0)`;

      animationFrame = requestAnimationFrame(followMouse);

    }


    function startCatAnimation() {

      if (animationFrame === null) {
        animationFrame = requestAnimationFrame(followMouse);
      }

    }


    startCatAnimation();


    document.addEventListener("visibilitychange", () => {

      if (document.hidden) {

        if (animationFrame !== null) {
          cancelAnimationFrame(animationFrame);
          animationFrame = null;
        }

        cat.classList.remove("visible", "running");

      } else {

        startCatAnimation();

      }

    });

  }


  // ==========================================
  // KATTINTÁSI CSILLÁMOK
  // ==========================================

  const sparkleContainer =
    document.getElementById("sparkleContainer");

  if (!prefersReducedMotion) {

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

        setTimeout(() => {
          sparkle.remove();
        }, 750);

      }

    });

  }


  // ==========================================
  // HÁTTÉRCSILLAGOK
  // ==========================================

  if (!prefersReducedMotion) {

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

  }


  // ==========================================
  // ORIGINAL JAZZ ZENE – WEB AUDIO API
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


  // ==========================================
  // HANGGENERÁLÁS
  // ==========================================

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

    const safeDuration = Math.max(0.03, duration);
    const safeAttack = Math.min(attack, safeDuration * 0.4);
    const safeRelease = Math.min(release, safeDuration * 0.8);

    const fadeOutStart = Math.max(
      safeAttack,
      safeDuration - safeRelease
    );

    oscillator.type = type;

    oscillator.frequency.setValueAtTime(
      frequency,
      time
    );

    oscillator.detune.setValueAtTime(
      detune,
      time
    );

    filter.type = "lowpass";

    filter.frequency.setValueAtTime(
      filterFrequency,
      time
    );

    gain.gain.setValueAtTime(
      0.0001,
      time
    );

    gain.gain.exponentialRampToValueAtTime(
      Math.max(volume, 0.0002),
      time + safeAttack
    );

    gain.gain.setValueAtTime(
      Math.max(volume, 0.0002),
      time + fadeOutStart
    );

    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      time + safeDuration
    );

    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    oscillator.start(time);
    oscillator.stop(time + safeDuration + 0.03);

  }


  // ==========================================
  // ZONGORA – AKKORDOK
  // ==========================================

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


  // ==========================================
  // ZONGORA – DALLAM
  // ==========================================

  function playPianoNote(
    frequency,
    time,
    volume = 0.045
  ) {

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


  // ==========================================
  // NAGYBŐGŐ
  // ==========================================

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


  // ==========================================
  // SZAXOFONSZERŰ DALLAM
  // ==========================================

  function playSax(
    frequency,
    time,
    duration = 0.32
  ) {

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


  // ==========================================
  // DOB – KICK
  // ==========================================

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


  // ==========================================
  // DOB – BRUSH
  // ==========================================

  function playBrush(
    time,
    volume = 0.025,
    duration = 0.12
  ) {

    if (!audioContext || !masterGain) return;

    const sampleCount = Math.max(
      1,
      Math.floor(audioContext.sampleRate * duration)
    );

    const buffer = audioContext.createBuffer(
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


  // ==========================================
  // DOB – CIN
  // ==========================================

  function playHiHat(time) {
    playBrush(time, 0.012, 0.055);
  }


  // ==========================================
  // ÜTEM
  // ==========================================

  function scheduleBeat(time, beatNumber, barNumber) {

    const chordIndex =
      barNumber % chordProgression.length;

    const chordData =
      chordProgression[chordIndex];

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

    const melodyPosition =
      (barNumber * 4 + beatNumber) % 32;

    const melodyPositions = [
      2, 5, 7, 10, 13, 15,
      18, 21, 23, 26, 29
    ];

    if (melodyPositions.includes(melodyPosition)) {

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


  // ==========================================
  // ÜTEMEZŐ
  // ==========================================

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


  // ==========================================
  // ZENEGOMBOK FRISSÍTÉSE
  // ==========================================

  const musicButtons = [
    document.getElementById("musicButton"),
    document.getElementById("footerMusicButton")
  ].filter(Boolean);

  function updateMusicButtons() {

    musicButtons.forEach(button => {

      button.textContent = musicPlaying
        ? "♫ Jazz: BE"
        : "♫ Jazz: KI";

      button.classList.toggle(
        "playing",
        musicPlaying
      );

      button.setAttribute(
        "aria-pressed",
        String(musicPlaying)
      );

    });

  }


  // ==========================================
  // ZENE INDÍTÁSA / LEÁLLÍTÁSA
  // ==========================================

  async function toggleMusic() {

    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) {

      alert(
        "A böngésződ nem támogatja a Web Audio API-t."
      );

      return;
    }

    try {

      if (!audioContext) {

        audioContext = new AudioContextClass();

        masterGain = audioContext.createGain();
        masterGain.gain.value = 0.0001;

        masterGain.connect(audioContext.destination);

      }

      if (audioContext.state === "suspended") {
        await audioContext.resume();
      }

      if (musicPlaying) {

        musicPlaying = false;

        clearInterval(schedulerTimer);
        schedulerTimer = null;

        masterGain.gain.cancelScheduledValues(
          audioContext.currentTime
        );

        masterGain.gain.setTargetAtTime(
          0.0001,
          audioContext.currentTime,
          0.08
        );

      } else {

        musicPlaying = true;

        masterGain.gain.cancelScheduledValues(
          audioContext.currentTime
        );

        masterGain.gain.setValueAtTime(
          Math.max(masterGain.gain.value, 0.0001),
          audioContext.currentTime
        );

        masterGain.gain.setTargetAtTime(
          0.55,
          audioContext.currentTime,
          0.08
        );

        nextNoteTime =
          audioContext.currentTime + 0.08;

        scheduler();

        clearInterval(schedulerTimer);

        schedulerTimer = setInterval(
          scheduler,
          25
        );

      }

      updateMusicButtons();

    } catch (error) {

      console.error(
        "Hiba történt a zene indításakor:",
        error
      );

      alert(
        "A zenét most nem sikerült elindítani. Próbáld újra!"
      );

    }

  }


  musicButtons.forEach(button => {
    button.addEventListener("click", toggleMusic);
  });

  updateMusicButtons();


  // ==========================================
  // LUMI ROBOTKÉP ELLENŐRZÉSE
  // ==========================================

  const robotImage =
    document.querySelector(".hero-robot");

  if (robotImage) {

    robotImage.addEventListener("error", () => {

      console.error(
        "Nem található a LUMI_robot.webp. Ellenőrizd a projektmappát."
      );

    });

  }


  // ==========================================
  // FAVICON ELLENŐRZÉSE
  // ==========================================

  const favicon = new Image();

  favicon.onerror = () => {

    console.error(
      "Nem található a favicon.png. Tedd az index.html mellé."
    );

  };

  favicon.src = "./favicon.png";

});