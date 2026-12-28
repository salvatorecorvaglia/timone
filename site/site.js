const captions = {
  overview: "See which workloads need attention and how much CPU each node uses.",
  topology: "Follow connections between resources in the simulated cluster.",
  issues: "Review critical failures, including repeated crashes and image pull errors.",
  metrics: "Compare node capacity with CPU and memory consumption by container.",
};
const link = document.querySelector(".frame > a");
const shot = link.querySelector("img");
const caption = document.querySelector("#preview-caption");
const buttons = document.querySelectorAll(".switch button");

for (const view of Object.keys(captions)) {
  const image = new Image();
  image.src = `../images/${view}.png`;
}

for (const button of buttons) {
  button.addEventListener("click", () => {
    const view = button.dataset.view;
    const path = `../images/${view}.png`;
    for (const item of buttons)
      item.setAttribute("aria-pressed", String(item === button));
    link.href = path;
    shot.src = path;
    shot.alt = `Timone ${view} — ${captions[view]}`;
    caption.textContent = captions[view];
  });
}
