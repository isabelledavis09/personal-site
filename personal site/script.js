const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");
const navLinks = document.querySelectorAll(".site-nav a");
const year = document.querySelector("#year");
const puttGreen = document.querySelector(".putt-green");
const puttBall = document.querySelector(".putt-ball");
const puttHole = document.querySelector(".putt-hole");
const puttAim = document.querySelector(".putt-aim");
const puttStatus = document.querySelector(".putt-status");
const puttSkip = document.querySelector(".putt-skip");
const homeSection = document.querySelector("#home");

year.textContent = new Date().getFullYear();

navToggle.addEventListener("click", () => {
  const isOpen = siteNav.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    siteNav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open navigation");
  });
});

const puttGame = {
  ball: { x: 0, y: 0, vx: 0, vy: 0 },
  dragging: false,
  rolling: false,
  sunk: false,
  dragStart: { x: 0, y: 0 },
  animationFrame: null,
};

function setBallPosition(x, y) {
  puttGame.ball.x = x;
  puttGame.ball.y = y;
  puttBall.style.left = `${x}px`;
  puttBall.style.top = `${y}px`;
  puttBall.style.bottom = "auto";
}

function resetPutt() {
  if (!puttGreen) return;

  const rect = puttGreen.getBoundingClientRect();
  puttGame.ball.vx = 0;
  puttGame.ball.vy = 0;
  puttGame.rolling = false;
  puttGame.sunk = false;
  puttBall.classList.remove("is-sunk");
  puttAim.classList.remove("is-visible");
  setBallPosition(rect.width * 0.18, rect.height * 0.78);
}

function getCenter(element) {
  const greenRect = puttGreen.getBoundingClientRect();
  const rect = element.getBoundingClientRect();

  return {
    x: rect.left - greenRect.left + rect.width / 2,
    y: rect.top - greenRect.top + rect.height / 2,
  };
}

function updateAimLine(pointer) {
  const dx = puttGame.ball.x - pointer.x;
  const dy = puttGame.ball.y - pointer.y;
  const distance = Math.min(Math.hypot(dx, dy), 190);
  const angle = Math.atan2(dy, dx);

  puttAim.style.left = `${puttGame.ball.x}px`;
  puttAim.style.top = `${puttGame.ball.y}px`;
  puttAim.style.width = `${distance}px`;
  puttAim.style.transform = `rotate(${angle}rad)`;
  puttAim.classList.add("is-visible");
}

function pointerFromEvent(event) {
  const rect = puttGreen.getBoundingClientRect();

  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
  };
}

function enterPortfolio() {
  puttStatus.textContent = "In the hole! Welcome to the round 💗";

  window.setTimeout(() => {
    homeSection.scrollIntoView({ behavior: "smooth" });
  }, 650);
}

function animatePutt() {
  if (!puttGame.rolling || puttGame.sunk) return;

  const rect = puttGreen.getBoundingClientRect();
  const radius = puttBall.offsetWidth / 2;
  const hole = getCenter(puttHole);

  puttGame.ball.x += puttGame.ball.vx;
  puttGame.ball.y += puttGame.ball.vy;
  puttGame.ball.vx *= 0.982;
  puttGame.ball.vy *= 0.982;

  if (puttGame.ball.x < radius || puttGame.ball.x > rect.width - radius) {
    puttGame.ball.vx *= -0.6;
    puttGame.ball.x = Math.max(radius, Math.min(rect.width - radius, puttGame.ball.x));
  }

  if (puttGame.ball.y < radius || puttGame.ball.y > rect.height - radius) {
    puttGame.ball.vy *= -0.6;
    puttGame.ball.y = Math.max(radius, Math.min(rect.height - radius, puttGame.ball.y));
  }

  setBallPosition(puttGame.ball.x, puttGame.ball.y);

  const distanceToHole = Math.hypot(puttGame.ball.x - hole.x, puttGame.ball.y - hole.y);
  const speed = Math.hypot(puttGame.ball.vx, puttGame.ball.vy);

  if (distanceToHole < 24 && speed < 9) {
    puttGame.sunk = true;
    puttGame.rolling = false;
    setBallPosition(hole.x, hole.y);
    puttBall.classList.add("is-sunk");
    enterPortfolio();
    return;
  }

  if (speed < 0.08) {
    puttGame.rolling = false;
    puttStatus.textContent = "So close. Try another putt 🌸";
    return;
  }

  puttGame.animationFrame = window.requestAnimationFrame(animatePutt);
}

function beginDrag(event) {
  if (puttGame.rolling || puttGame.sunk) return;

  event.preventDefault();
  puttGreen.setPointerCapture(event.pointerId);
  puttGame.dragging = true;
  puttGame.dragStart = pointerFromEvent(event);
  puttStatus.textContent = "Pull back, aim, and release 🏌️‍♀️";
  updateAimLine(puttGame.dragStart);
}

function moveDrag(event) {
  if (!puttGame.dragging) return;

  event.preventDefault();
  updateAimLine(pointerFromEvent(event));
}

function releaseDrag(event) {
  if (!puttGame.dragging) return;

  if (puttGreen.hasPointerCapture(event.pointerId)) {
    puttGreen.releasePointerCapture(event.pointerId);
  }

  const pointer = pointerFromEvent(event);
  const dx = puttGame.ball.x - pointer.x;
  const dy = puttGame.ball.y - pointer.y;
  const distance = Math.min(Math.hypot(dx, dy), 190);
  const power = distance / 17;

  puttGame.dragging = false;
  puttAim.classList.remove("is-visible");

  if (power < 1.1) {
    puttStatus.textContent = "Give it a little more sparkle ✨";
    return;
  }

  const angle = Math.atan2(dy, dx);
  puttGame.ball.vx = Math.cos(angle) * power;
  puttGame.ball.vy = Math.sin(angle) * power;
  puttGame.rolling = true;
  puttStatus.textContent = "Rolling...";
  window.cancelAnimationFrame(puttGame.animationFrame);
  puttGame.animationFrame = window.requestAnimationFrame(animatePutt);
}

if (puttGreen && puttBall && puttHole) {
  resetPutt();

  puttBall.addEventListener("pointerdown", beginDrag);
  puttGreen.addEventListener("pointermove", moveDrag);
  puttGreen.addEventListener("pointerup", releaseDrag);
  puttGreen.addEventListener("pointercancel", releaseDrag);
  puttSkip.addEventListener("click", () => homeSection.scrollIntoView({ behavior: "smooth" }));
  window.addEventListener("resize", resetPutt);
}
