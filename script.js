(() => {
  "use strict";

  const scenes = [...document.querySelectorAll(".scene")];
  const dots = [...document.querySelectorAll(".nav-dot")];
  const petalsLayer = document.getElementById("petalLayer");
  const particlesLayer = document.getElementById("particles");

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  let currentScene = 0;
  let letterStarted = false;
  let player = null;
  let playerReady = false;
  let musicPlaying = false;
  let pendingPlay = false;

  const letter = `ملاك،

يمكن مش كل الكلام بنعرف نحكيه بوقته، عشان هيك حبيت أتركلك هالرسالة هون.

وجودك إله مكانة حلوة، وضحكتك من التفاصيل اللي بتخلّي اليوم ألطف.

بتمنالك راحة بال، وفرح كثير، وأيام تليق فيكي.

وإذا في إشي بدي إياكي تتذكريه، فهو إنك إنسانة مميزة، وبتستاهلي كل خير.

يا بنت الحلال، خلي ضحكتك دايمًا حاضرة 😂❤️`;

  /* التنقل بين المشاهد */

  function goToScene(index) {
    const next = Math.max(
      0,
      Math.min(scenes.length - 1, Number(index))
    );

    scenes.forEach((scene, i) => {
      scene.classList.toggle("active", i === next);
      scene.setAttribute(
        "aria-hidden",
        i === next ? "false" : "true"
      );
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle("active", i === next);
    });

    currentScene = next;

    if (next === 2 && !letterStarted) {
      typeLetter();
    }

    if (next === 3) {
      celebrate();
    }

    window.scrollTo({
      top: 0,
      behavior: reducedMotion ? "auto" : "smooth"
    });
  }

  document.querySelectorAll("[data-next]").forEach(button => {
    button.addEventListener("click", () => {
      goToScene(button.dataset.next);
    });
  });

  dots.forEach(dot => {
    dot.addEventListener("click", () => {
      goToScene(dot.dataset.scene);
    });
  });

  document
    .getElementById("replayButton")
    .addEventListener("click", () => {
      goToScene(0);
    });

  /* كتابة الرسالة حرفًا حرفًا */

  function typeLetter() {
    letterStarted = true;

    const target = document.getElementById("letterText");
    const cursor = document.getElementById("typingCursor");

    if (reducedMotion) {
      target.textContent = letter;
      cursor.hidden = true;
      return;
    }

    let index = 0;

    const timer = setInterval(() => {
      if (currentScene !== 2) return;

      target.textContent += letter.charAt(index);
      index++;

      if (index >= letter.length) {
        clearInterval(timer);
        cursor.hidden = true;
      }
    }, 38);
  }

  /* الرسائل المخفية داخل النجوم */

  document.querySelectorAll(".secret-star").forEach(star => {
    star.addEventListener("click", () => {
      const output = document.getElementById("secretMessage");

      output.textContent = star.dataset.message;
      output.animate(
        [
          { opacity: 0, transform: "translateY(8px)" },
          { opacity: 1, transform: "translateY(0)" }
        ],
        {
          duration: 450,
          fill: "forwards"
        }
      );
    });
  });

  /* النجوم المتحركة */

  function createAmbientParticles() {
    if (reducedMotion) return;

    for (let i = 0; i < 34; i++) {
      const particle = document.createElement("span");

      particle.className = "particle";
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.animationDuration =
        `${9 + Math.random() * 13}s`;
      particle.style.animationDelay =
        `${Math.random() * -18}s`;
      particle.style.opacity =
        `${0.2 + Math.random() * 0.55}`;

      particlesLayer.appendChild(particle);
    }
  }

  /* تساقط البتلات */

  function rainPetals(count = 22) {
    if (reducedMotion) return;

    for (let i = 0; i < count; i++) {
      const petal = document.createElement("span");

      petal.className = "falling-petal";
      petal.style.left = `${Math.random() * 100}%`;
      petal.style.animationDuration =
        `${5 + Math.random() * 5}s`;
      petal.style.animationDelay =
        `${Math.random() * 2}s`;
      petal.style.setProperty(
        "--drift",
        `${-100 + Math.random() * 200}px`
      );

      petalsLayer.appendChild(petal);

      petal.addEventListener(
        "animationend",
        () => petal.remove(),
        { once: true }
      );
    }
  }

  /* مؤثرات شاشة النهاية */

  function celebrate() {
    rainPetals(38);

    if (reducedMotion) return;

    for (let i = 0; i < 26; i++) {
      const star = document.createElement("span");

      star.className = "particle";
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${15 + Math.random() * 70}%`;
      star.style.animationDuration =
        `${2 + Math.random() * 3}s`;
      star.style.animationDelay = `${Math.random()}s`;

      particlesLayer.appendChild(star);

      setTimeout(() => {
        star.remove();
      }, 5500);
    }
  }

  /* تشغيل الأغنية عبر YouTube */

  const musicButton = document.getElementById("musicButton");
  const musicDock = document.querySelector(".music-dock");

  function updateMusicButton() {
    document.getElementById("musicIcon").textContent =
      musicPlaying ? "Ⅱ" : "▶";

    document.getElementById("musicLabel").textContent =
      musicPlaying ? "إيقاف مؤقت" : "شغّل الأغنية";

    musicDock.classList.toggle("paused", !musicPlaying);
  }

  function playMusic() {
    if (!playerReady || !player) {
      pendingPlay = true;
      document.getElementById("musicLabel").textContent =
        "جاري تجهيز الأغنية…";
      return;
    }

    pendingPlay = false;
    player.playVideo();
  }

  function createYouTubePlayer() {
    if (player || !window.YT || !window.YT.Player) return;

    player = new YT.Player("youtubePlayer", {
      width: "180",
      height: "102",
      videoId: "CIuagRrEcPw",

      playerVars: {
        autoplay: 0,
        controls: 1,
        playsinline: 1,
        rel: 0
      },

      events: {
        onReady: () => {
          playerReady = true;

          if (pendingPlay) {
            playMusic();
          }
        },

        onStateChange: event => {
          musicPlaying =
            event.data === YT.PlayerState.PLAYING;

          updateMusicButton();
        },

        onError: () => {
          document.getElementById("musicLabel").textContent =
            "تعذّر تشغيل الأغنية";
        }
      }
    });
  }

  window.onYouTubeIframeAPIReady = createYouTubePlayer;

  // إذا كانت مكتبة YouTube جاهزة قبل تحميل هذا الملف
  if (window.YT && window.YT.Player) {
    createYouTubePlayer();
  }

  musicButton.addEventListener("click", () => {
    if (!playerReady || !player) {
      pendingPlay = true;

      document.getElementById("musicLabel").textContent =
        "جاري تجهيز الأغنية…";

      return;
    }

    if (musicPlaying) {
      player.pauseVideo();
    } else {
      playMusic();
    }
  });

  /* بداية الموقع */

  createAmbientParticles();

  if (!reducedMotion) {
    rainPetals(12);
  }

  updateMusicButton();

})();
