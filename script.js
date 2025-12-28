/* ===============================
   REAL DOWNLOAD + SPEED + ETA
================================ */

const btn = document.getElementById("downloadBtn");
const progressBox = document.getElementById("progressBox");
const progressText = document.getElementById("progressText");
const statusText = document.getElementById("statusText");
const speedText = document.getElementById("speedText");
const etaText = document.getElementById("etaText");
const circle = document.querySelector(".progress-circle");

const APK_URL = "ShopSeva_APP.apk";

btn.addEventListener("click", async () => {
  btn.style.display = "none";
  progressBox.classList.remove("hidden");

  statusText.innerText = "Downloading…";
  speedText.innerText = "0 KB/s";
  etaText.innerText = "Calculating time…";

  try {
    const response = await fetch(APK_URL);
    if (!response.ok) throw new Error("Download failed");

    const total = parseInt(response.headers.get("content-length"), 10);
    const reader = response.body.getReader();

    let received = 0;
    let lastTime = Date.now();
    let lastReceived = 0;

    const chunks = [];

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      chunks.push(value);
      received += value.length;

      const now = Date.now();
      const timeDiff = (now - lastTime) / 1000;

      if (timeDiff >= 0.5) {
        const bytesDiff = received - lastReceived;
        const speed = bytesDiff / timeDiff;

        speedText.innerText = formatSpeed(speed);
        etaText.innerText = calculateETA(total, received, speed);

        lastTime = now;
        lastReceived = received;
      }

      const percent = Math.floor((received / total) * 100);
      updateProgress(percent);
    }

    updateProgress(100);
    speedText.innerText = "";
    etaText.innerText = "";
    statusText.innerText = "Installing…";

    const blob = new Blob(chunks, {
      type: "application/vnd.android.package-archive"
    });

    const url = URL.createObjectURL(blob);

    setTimeout(() => {
      statusText.innerText = "Download Complete";
      triggerDownload(url);
    }, 1200);

  } catch (err) {
    statusText.innerText = "Download Failed";
    speedText.innerText = "";
    etaText.innerText = "";
    console.error(err);
  }
});

/* ===============================
   HELPERS
================================ */

function updateProgress(progress) {
  progressText.innerText = progress + "%";
  circle.style.background =
    `conic-gradient(#1a73e8 ${progress * 3.6}deg, #e0e0e0 0deg)`;
}

function formatSpeed(bytesPerSec) {
  if (!bytesPerSec || bytesPerSec <= 0) return "0 KB/s";

  if (bytesPerSec > 1024 * 1024) {
    return (bytesPerSec / (1024 * 1024)).toFixed(2) + " MB/s";
  }
  return (bytesPerSec / 1024).toFixed(1) + " KB/s";
}

function calculateETA(total, received, speed) {
  if (!speed || speed <= 0) return "Calculating time…";

  const remainingBytes = total - received;
  const seconds = Math.floor(remainingBytes / speed);

  if (seconds < 60) return `${seconds} sec remaining`;

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return `${mins} min ${secs} sec remaining`;
}

function triggerDownload(url) {
  const a = document.createElement("a");
  a.href = url;
  a.download = "ShopSeva_APP.apk";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}


/* ===============================
   SLIDER + VIDEO + SKELETON
================================ */
const slider = document.getElementById("slider");
const slides = document.querySelectorAll(".slide");
const dotsBox = document.getElementById("sliderDots");

let index = 0;
const intervalTime = 3000;

// Pagination dots
slides.forEach((_, i) => {
  const dot = document.createElement("div");
  dot.className = "dot" + (i === 0 ? " active" : "");
  dot.onclick = () => goToSlide(i);
  dotsBox.appendChild(dot);
});

// Auto slide
let auto = setInterval(nextSlide, intervalTime);

function nextSlide() {
  index = (index + 1) % slides.length;
  goToSlide(index);
}

function goToSlide(i) {
  index = i;
  slider.scrollTo({
    left: slides[i].offsetLeft,
    behavior: "smooth"
  });
  updateDots();
  resetAuto();
}

function updateDots() {
  dotsBox.querySelectorAll(".dot").forEach((d, i) =>
    d.classList.toggle("active", i === index)
  );
}

function resetAuto() {
  clearInterval(auto);
  auto = setInterval(nextSlide, intervalTime);
}

/* ===============================
   PLAY STORE STYLE FULLSCREEN PAGER
================================ */
const overlay = document.getElementById("previewOverlay");
const track = document.getElementById("previewTrack");
const pager = document.getElementById("previewPager");
const closeBtn = document.querySelector(".close-preview");

let previewIndex = 0;
let startX = 0;
let currentX = 0;
let isDragging = false;

// Open fullscreen
slides.forEach((slide, i) => {
  slide.addEventListener("click", () => {
    openPreview(i);
  });
});

function openPreview(startIndex) {
  track.innerHTML = "";
  previewIndex = startIndex;

  slides.forEach(slide => {
    const type = slide.dataset.type;
    const src = slide.dataset.src;

    const wrapper = document.createElement("div");
    wrapper.className = "preview-slide";

    if (type === "image") {
      const img = slide.querySelector("img").cloneNode(true);
      wrapper.appendChild(img);
    }

    if (type === "video") {
      const video = document.createElement("video");
      video.src = src;
      video.controls = true;
      video.autoplay = false;
      video.playsInline = true;
      wrapper.appendChild(video);
    }

    track.appendChild(wrapper);
  });

  overlay.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  updatePager();
  updatePosition();
}

// Swipe logic
overlay.addEventListener("touchstart", e => {
  startX = e.touches[0].clientX;
  isDragging = true;
});

overlay.addEventListener("touchmove", e => {
  if (!isDragging) return;
  currentX = e.touches[0].clientX - startX;
  track.style.transform =
    `translateX(calc(${-previewIndex * 100}vw + ${currentX}px))`;
});

overlay.addEventListener("touchend", () => {
  isDragging = false;
  handleSwipe();
});

// Desktop swipe
overlay.addEventListener("mousedown", e => {
  startX = e.clientX;
  isDragging = true;
});

overlay.addEventListener("mousemove", e => {
  if (!isDragging) return;
  currentX = e.clientX - startX;
  track.style.transform =
    `translateX(calc(${-previewIndex * 100}vw + ${currentX}px))`;
});

overlay.addEventListener("mouseup", () => {
  isDragging = false;
  handleSwipe();
});

function handleSwipe() {
  if (currentX < -80 && previewIndex < slides.length - 1) {
    previewIndex++;
  } else if (currentX > 80 && previewIndex > 0) {
    previewIndex--;
  }
  currentX = 0;
  updatePosition();
  updatePager();
}

// Update UI
function updatePosition() {
  track.style.transform = `translateX(-${previewIndex * 100}vw)`;
}

function updatePager() {
  pager.textContent = `${previewIndex + 1} / ${slides.length}`;
}

// Close
closeBtn.onclick = closePreview;
overlay.addEventListener("click", e => {
  if (e.target === overlay) closePreview();
});

document.addEventListener("keydown", e => {
  if (e.key === "Escape") closePreview();
});

function closePreview() {
  overlay.classList.add("hidden");
  track.innerHTML = "";
  document.body.style.overflow = "";
}
