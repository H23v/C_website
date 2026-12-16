// Three loose, moving pencil strokes shared by the cursor and the loading ring.
export function drawSketchRing(paths, now) {
  const phase = now * 0.0007;
  const starts = [-2.7, -2.12, -1.34];
  const sweeps = [6.02, 5.34, 4.93];
  const rotation = -0.37 + Math.sin(phase * 0.7) * 0.085;
  const cosine = Math.cos(rotation);
  const sine = Math.sin(rotation);

  paths.forEach((path, layer) => {
    const segments = 48;
    const points = [];
    for (let i = 0; i <= segments; i++) {
      const progress = i / segments;
      const angle = starts[layer] + sweeps[layer] * progress;
      const wobble = 1
        + 0.075 * Math.sin(angle * 3 + phase + layer * 1.7)
        + 0.038 * Math.cos(angle * 7 - phase * 1.15 + layer)
        + 0.018 * Math.sin(angle * 11 + phase * 0.65);
      const rx = (31 + layer * 2.4) * wobble;
      const ry = (29 + layer * 1.3) * wobble;
      const x = Math.cos(angle) * rx;
      const y = Math.sin(angle) * ry;
      points.push([50 + x * cosine - y * sine, 50 + x * sine + y * cosine]);
    }
    const midpoint = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let d = `M ${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)}`;
    for (let i = 1; i < points.length; i++) {
      const end = midpoint(points[i - 1], points[i]);
      d += ` Q ${points[i - 1][0].toFixed(2)} ${points[i - 1][1].toFixed(2)} ${end[0].toFixed(2)} ${end[1].toFixed(2)}`;
    }
    d += ` L ${points[segments][0].toFixed(2)} ${points[segments][1].toFixed(2)}`;
    path.setAttribute('d', d);
  });
}
