const icons = {
  search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.5 15.5 4.2 4.2"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  external: '<path d="M13 5h6v6m0-6-8 8m-2-7H5v13h13v-4"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  bookmark: '<path d="M6 4h12a1 1 0 0 1 1 1v15l-7-4-7 4V5a1 1 0 0 1 1-1Z"/>',
  file: '<path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10Zm0 0v7h7M8 14h8m-8 3h6"/>',
  pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  heart: '<path d="M20.5 5.5a4.7 4.7 0 0 0-6.7 0L12 7.4l-1.8-1.9a4.7 4.7 0 0 0-6.7 6.6l8.5 8.5 8.5-8.5a4.6 4.6 0 0 0 0-6.6Z"/>',
  hands: '<path d="M3 12h3l4 3h4a2 2 0 0 1 0 4H8l-5-3Zm11 3 4-3c1.8-1.2 3.6 1.4 2 2.7l-5 4.3M8 8l4-4 4 4-4 4Z"/>',
  tag: '<path d="M3 4h9l8.5 8.5a2 2 0 0 1 0 2.8l-5.2 5.2a2 2 0 0 1-2.8 0L4 12V4Z"/><circle cx="8" cy="8" r="1.2"/>',
  gamepad: '<path d="M7 6h10a4 4 0 0 1 4 3.4l1 5.8c.4 2.5-2 4-4 2.3L15 15H9l-3 2.5c-2 1.7-4.4.2-4-2.3l1-5.8A4 4 0 0 1 7 6Zm0 3v4m-2-2h4m7-1h.01M19 12h.01"/>',
  book: '<path d="M12 6C8 3 4 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-2-1-6-2-10 1Zm0 0v14"/>',
  home: '<path d="m3 11 9-8 9 8M5.5 9v12h13V9M10 21v-7h4v7"/>',
  users: '<circle cx="9" cy="7.5" r="3.5"/><path d="M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2m0-16a3.5 3.5 0 0 1 0 7m3 2.9a5 5 0 0 1 3 4.1v2"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5Z"/>',
};

export function icon(name) {
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
}

function drawRidge(context, x, y, count, scale, phase) {
  for (let ring = 1; ring <= count; ring++) {
    context.beginPath();
    for (let point = 0; point <= 140; point++) {
      const angle = point / 140 * Math.PI * 2;
      const spread = ring * scale;
      const ripple = 1 + .11 * Math.sin(3 * angle + phase + ring * .09)
        + .075 * Math.cos(5 * angle - phase + ring * .17)
        + .027 * Math.sin(9 * angle + ring * .3);
      const horizontal = x + ring * 4 + Math.cos(angle) * spread * 1.36 * ripple;
      const vertical = y - ring * 2 + Math.sin(angle) * spread * .92 * ripple;
      if (point === 0) context.moveTo(horizontal, vertical);
      else context.lineTo(horizontal, vertical);
    }
    context.closePath();
    context.strokeStyle = ring % 5 === 0 ? '#84a68a87' : '#75937949';
    context.stroke();
  }
}

export function paintTerrain(canvas) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const { width, height } = canvas;
  context.lineWidth = 1;
  context.strokeStyle = '#81a18e26';
  context.beginPath();
  for (let x = 26; x < width; x += 53) {
    context.moveTo(x, 0);
    context.lineTo(x, height);
  }
  for (let y = 28; y < height; y += 55) {
    context.moveTo(0, y);
    context.lineTo(width, y);
  }
  context.stroke();
  drawRidge(context, 575, 260, 24, 14, .72);
  drawRidge(context, 780, 564, 8, 13, 1.6);

  context.strokeStyle = '#ffcf75b8';
  context.lineWidth = 2;
  context.setLineDash([4, 8]);
  context.beginPath();
  context.moveTo(345, 428);
  context.bezierCurveTo(386, 416, 413, 323, 475, 339);
  context.bezierCurveTo(516, 350, 625, 325, 619, 263);
  context.bezierCurveTo(617, 246, 603, 232, 580, 226);
  context.stroke();
  context.setLineDash([]);

  context.strokeStyle = '#ffcf75';
  context.beginPath();
  context.arc(345, 428, 5, 0, Math.PI * 2);
  context.moveTo(589, 226);
  context.arc(580, 226, 9, 0, Math.PI * 2);
  context.stroke();
  context.strokeStyle = '#ffcf7566';
  context.beginPath();
  context.arc(580, 226, 19, 0, Math.PI * 2);
  context.stroke();
  context.fillStyle = '#ffcf75';
  context.beginPath();
  context.arc(580, 226, 3, 0, Math.PI * 2);
  context.fill();
}
