// What each project looks like on a scope. Every signal is a function of place (0 to 1 across the screen) and time, between -1 and 1.
const TAU = Math.PI * 2, wrap = (v) => v - Math.floor(v), gauss = (x, m, s) => Math.exp(-(((x - m) / s) ** 2));
const coin = (n) => wrap(Math.sin(n * 127.1 + 11.7) * 43758.5453) > .5 ? 1 : 0;
export const SIGNALS = {
  steps: (u, t) => { const x = wrap(u - t * .06) * 2 % 1; return -.75 + Math.floor(x * 5) * .37; },                                  // one stage after another
  sine: (u, t) => .75 * Math.sin(TAU * (u * 3 - t * .4)),
  pulse: (u, t) => (wrap(u * 6 - t * .5) < .5 + .36 * Math.sin(TAU * (u * .5 - t * .1)) ? .65 : -.65),                               // width carries the message
  voice: (u, t) => { const x = u * 2.2 + t * .35, e = Math.max(0, Math.sin(x * 4.1) * Math.sin(x * 1.7 + 1)); return e * Math.sin(x * 95) * Math.cos(x * 23) * 1.1; },
  bits: (u, t) => (coin(Math.floor(u * 22 + t * 3)) ? .6 : -.6),
  saw: (u, t) => wrap(u * 4 - t * .4) * 1.4 - .7,
  heart: (u, t) => { const x = wrap(u * 2.4 - t * .5); return .13 * gauss(x, .22, .035) - .14 * gauss(x, .36, .012) + .95 * gauss(x, .4, .014) - .3 * gauss(x, .44, .014) + .24 * gauss(x, .64, .05) - .2; },
  parabola: (u, t) => { const x = wrap(u * 2 - t * .25) * 2 - 1; return .8 - 1.5 * x * x; },
  levels: (u, t) => [-.7, .1, -.3, .7, .3, -.5, .5, -.1][Math.floor(wrap(u * 1.2 - t * .08) * 8)],
  day: (u, t) => { const x = wrap(u - t * .08) * TAU; return Math.max(-.25, Math.sin(x)) * .8 - .1; },                                  // sun up, sun down
  step: (u, t) => { const x = wrap(u * 1.0001 - t * .1) * 1.25; return x < .12 ? -.6 : x < .5 ? .1 : .1 + .55 * (1 - Math.exp(-(x - .5) * 9)) + .12 * Math.exp(-(x - .5) * 16) * Math.sin((x - .5) * 90); }, // a reflection coming back
  match: (u, t) => { const c = .5 + .3 * Math.sin(t * .4), x = (u - c) * 60; return (Math.abs(x) < .01 ? 1 : Math.sin(x) / x) * .95 - .1; }, // two things lining up
  click: (u, t) => { const x = wrap(u - t * .12) * 1.6; return x < .3 ? -.6 : x < .42 ? (coin(Math.floor(x * 190)) ? .6 : -.6) : x < 1.1 ? .6 : -.6; },  // a button bounces before it settles
};
