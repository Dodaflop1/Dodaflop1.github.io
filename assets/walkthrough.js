// Highlight the step nearest the reading line and reveal its matching series.
const steps = [...document.querySelectorAll(".step")];
const story = document.querySelector(".story");
let scheduled = false;
function syncStory() {
  scheduled = false;
  const narrow = matchMedia("(max-width: 760px)").matches;
  const readingLine = innerHeight * (narrow ? .64 : .54);
  let active = 0;
  steps.forEach((step, i) => {
    if (step.getBoundingClientRect().top <= readingLine) active = i;
  });
  if (story.dataset.stage !== String(active)) {
    story.dataset.stage = active;
    steps.forEach((step, i) => step.classList.toggle("active", i === active));
  }
}
function schedule() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(syncStory);
}
addEventListener("scroll", schedule, {passive: true});
addEventListener("resize", schedule);
addEventListener("pageshow", schedule);
syncStory();
