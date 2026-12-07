// Horizontal position and height above the base are normalized to the light field.
// Integer harmonics keep the workspace animation continuous when its phase wraps.
export const auroraCurtain = `
vec4 curtainLight(float x, float height, float time, vec3 first, vec3 middle, vec3 accent) {
  float drift = sin(6.1*x + .6*sin(time)) + .42*sin(12.*x-time);
  float fold = x + .038*drift + .034*height;
  float arch = .18 + .11*cos(6.8*fold-time) + .048*sin(15.*fold+time);
  float distanceToFold = height-arch;
  float shoulder = distanceToFold / mix(.40,.23,smoothstep(-.08,.18,distanceToFold));
  float veil = exp(-shoulder*shoulder);
  float pleat = .5 + .5*cos(38.*fold + 1.4*drift + sin(time));
  float silk = veil * (.23 + .30*pleat*pleat);
  float mist = exp(-2.8*height*height) * (.37 + .10*cos(8.*x-time));
  float lane = .5 - .5*cos(6.28*fold + .55*sin(time));
  vec3 hue = mix(first,middle,smoothstep(.08,.83,lane));
  hue = mix(hue,accent,.32*smoothstep(.52,.96,pleat)*veil);
  return vec4(hue, clamp(mist+silk,0.,1.));
}`;
