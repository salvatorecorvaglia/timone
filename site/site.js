const captions = {
	overview:
		"See which workloads need attention and how much CPU each node uses.",
	topology: "Follow connections between resources in the simulated cluster.",
	issues:
		"Review critical failures, including repeated crashes and image pull errors.",
	metrics:
		"Compare node capacity with CPU and memory consumption by container.",
};
const frame = document.querySelector(".frame");
const buttons = document.querySelectorAll(".views button");
for (const button of buttons) {
	button.onclick = () => {
		const view = button.dataset.view;
		for (const item of buttons)
			item.setAttribute("aria-pressed", item === button);
		frame.href = frame.firstElementChild.src = "../images/" + view + ".png";
		frame.firstElementChild.alt = "Timone " + view + " — " + captions[view];
		document.querySelector("#preview p").textContent = captions[view];
	};
}

// Draw two fields of points that follow the same wave at different phases.
const canvas = document.querySelector("canvas");
new ResizeObserver(() => {
	const scale = Math.min(devicePixelRatio, 2);
	const { clientWidth: w, clientHeight: h } = canvas;
	canvas.width = w * scale;
	canvas.height = h * scale;
	const ctx = canvas.getContext("2d");
	ctx.scale(scale, scale);
	for (let x = 0; x < w; x += 7) {
		const t = x / w;
		ctx.fillStyle = t < 0.5 ? "#569fff" : "#58dfd2";
		for (let row = 0; row < 42; row++) {
			const y =
				h * (0.56 + 0.18 * Math.sin(10 * t + row * 0.035 - 1.1)) +
				(row - 20) * 5;
			ctx.globalAlpha =
				Math.pow(Math.abs(2 * t - 1), 2) * Math.sin((row * Math.PI) / 42) * 0.8;
			ctx.beginPath();
			ctx.arc(x, y, 1.15, 0, Math.PI * 2);
			ctx.fill();
		}
	}
}).observe(canvas);
