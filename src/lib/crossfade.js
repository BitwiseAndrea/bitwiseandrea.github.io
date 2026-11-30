// crossfade.js
// -----------------------------------------------------------------------------
// Show a value that blends between two scroll keyframes (a gradient, a
// colour) without repainting it every tick: two stacked layers hold the
// keyframes' own values and the upper one fades in by opacity, which the
// browser does without repainting. Blending colours linearly and fading
// one layer over the other give the same pixels.
//
// Crossing into the next pair of keyframes never repaints what's on screen:
// the layer already showing the right value stays (drops under when
// scrolling down, stays on top when scrolling up), and only the other one,
// invisible at that moment, gets a new value.
//
// `seeThrough` is for translucent values (a glow): an opaque layer can sit
// under the fade at full strength, but a translucent one would add to the
// fading layer and brighten mid-way, so it fades out as the other fades in.
// That dims the overlap slightly (at most a quarter of alpha² at halfway)
// and stays continuous at both ends, so crossing a keyframe never jumps.

export function crossfade(a, b, { prop = 'backgroundImage', seeThrough = false } = {}) {
  const layers = [a, b];
  const held = ['', ''];
  const paint = (i, v) => {
    if (held[i] !== v) { layers[i].style[prop] = v; held[i] = v; }
  };
  return (from, to, t) => {
    let base = 0;
    if (held[0] === from) base = 0;
    else if (held[1] === from) base = 1;
    else if (held[0] === to) base = 1;
    else if (held[1] === to) base = 0;
    const top = 1 - base;
    paint(base, from);
    paint(top, to);
    layers[base].style.zIndex = '0';
    layers[base].style.opacity = seeThrough ? String(1 - t) : '1';
    layers[top].style.zIndex = '1';
    layers[top].style.opacity = String(t);
  };
}
