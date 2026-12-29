let apples = [];
let treeIsBlooming = false;

function setup() {
  const holder = document.getElementById('tree-canvas');
  const canvasWidth = Math.max(280, holder.clientWidth);
  const canvasHeight = Math.max(380, holder.clientHeight);
  const canvas = createCanvas(canvasWidth, canvasHeight);
  canvas.parent('tree-canvas');
  noStroke();

  if ('ResizeObserver' in window) {
    const resizeObserver = new ResizeObserver(() => resizeTreeCanvas());
    resizeObserver.observe(holder);
  } else {
    window.addEventListener('resize', resizeTreeCanvas);
  }
}

function resizeTreeCanvas() {
  const holder = document.getElementById('tree-canvas');
  const nextWidth = Math.max(280, holder.clientWidth);
  const nextHeight = Math.max(380, holder.clientHeight);
  if (Math.abs(width - nextWidth) > 2 || Math.abs(height - nextHeight) > 2) {
    resizeCanvas(nextWidth, nextHeight);
  }
}

function draw() {
  background('#dff2ff');

  // Ground
  fill('#87bd63');
  ellipse(width / 2, height - 35, width * 0.68, 42);

  // Tree trunk
  const trunkTop = height * 0.46;
  fill('#8a5a3c');
  beginShape();
  vertex(width * 0.43, height - 48);
  vertex(width * 0.57, height - 48);
  vertex(width * 0.54, trunkTop);
  vertex(width * 0.46, trunkTop);
  endShape(CLOSE);

  // Empty tree branches
  stroke('#8a5a3c');
  strokeWeight(Math.max(10, width * 0.025));
  line(width * 0.50, height * 0.55, width * 0.34, height * 0.36);
  line(width * 0.50, height * 0.50, width * 0.66, height * 0.33);
  line(width * 0.46, height * 0.62, width * 0.30, height * 0.55);
  line(width * 0.54, height * 0.60, width * 0.70, height * 0.52);
  noStroke();

  // Every apple is placed on a branch in the left or right part of the canopy.
  const appleSlots = [
    [0.38, 0.43],
    [0.44, 0.36],
    [0.51, 0.43],
    [0.58, 0.35],
    [0.64, 0.43]
  ];

  apples.forEach((apple, index) => {
    const slot = appleSlots[index % appleSlots.length];
    const x = width * slot[0];
    const y = height * slot[1];

    fill('#d93636');
    ellipse(x, y, 30, 32);
    fill('#7a2c22');
    rect(x - 2, y - 20, 4, 10, 2);
    fill('#5c9a45');
    ellipse(x + 8, y - 17, 12, 6);
  });

  if (treeIsBlooming) {
    drawFlowers();
  }
}

function drawFlowers() {
  const flowerSlots = [
    [0.32, 0.47], [0.38, 0.36], [0.44, 0.29],
    [0.50, 0.38], [0.56, 0.30], [0.62, 0.39],
    [0.68, 0.48], [0.50, 0.22]
  ];

  flowerSlots.forEach(([relativeX, relativeY], index) => {
    const x = width * relativeX;
    const y = height * relativeY;
    noStroke();
    fill('#ffb7c5');

    ellipse(x - 6, y, 10, 14);
    ellipse(x + 6, y, 10, 14);
    ellipse(x, y - 6, 14, 10);
    ellipse(x, y + 6, 14, 10);
    fill(index % 2 === 0 ? '#fff59d' : '#ffd54f');
    ellipse(x, y, 7, 7);
  });
}

function growApple() {
  apples.push({ id: Date.now() });
}

function setTreeBlooming(isBlooming) {
  treeIsBlooming = isBlooming;
}

function resetApples() {
  apples = [];
  treeIsBlooming = false;
}
