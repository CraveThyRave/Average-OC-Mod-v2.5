#pragma header
uniform float u_time;
uniform float aspect;
uniform sampler2D levels;
uniform vec4 barRect;
const vec2 k = vec2(
	(sqrt(3.0) - 1.0) / 2.0,
	(3.0 - sqrt(3.0)) / 6.0
);

vec2 hash(vec2 v) {
	v = vec2(dot(v, vec2(127.1, 311.7)), dot(v, vec2(269.5, 183.3)));
	return 2.0 * fract(sin(v) * 43758.5453123) - 1.0;
}

uniform sampler2D waveField;
uniform float cachedNoise;

float noise(vec2 v) {
    if(cachedNoise > 0.5) {
        float band = step(50.0, v.x);
        vec2 coord = vec2(((v.x + v.y) * 0.5 + 11.0 - 102.0 * band) / 24.0,
            (v.y - v.x + 2.75) / 11.0 + 0.5 * band);
        if(coord.x > 0.001 && coord.x < 0.999 && abs(v.y - v.x) < 2.73) {
            vec2 value = texture2D(waveField, coord).rg;
            return dot(value, vec2(4.0, 4.0 / 255.0)) - 2.0;
        }
    }
	vec2 i = floor(v + (v.x + v.y) * k.x);
	vec2 a = v - i + (i.x + i.y) * k.y;
	float m = step(a.y, a.x); 
	vec2 o = vec2(m, 1.0 - m);
	vec2 b = a - o + k.y;
	vec2 c = a - 1.0 + 2.0 * k.y;
	vec3 h = max(0.5 - vec3(dot(a, a), dot(b, b), dot(c, c)), 0.0);
	h *= h;
	vec3 n = (h * h) * vec3(dot(a, hash(i)), dot(b, hash(i + o)), dot(c, hash(i + 1.0)));
	return dot(n, vec3(70.0));
}

float waveMask(vec2 coordinate) {
    vec2 uv = coordinate * vec2(aspect, 1.0) - u_time / 10.0;
    float weight = 0.0;
    for(float i = 0.0; i < 2.0; i++) {
        uv = vec2(noise(uv + 100.0 + u_time / 17.0 + i), noise(uv + 10.0));
        weight += sin(10.0 * (uv.x - uv.y));
    }
    return 1.0 - (smoothstep(-0.25, 0.25, weight) * 0.75 + 0.1);
}
uniform vec3 inkColor;
void main()
{
    vec2 uv = openfl_TextureCoordv;
    float wave = waveMask(uv);
    vec2 bar = (uv - barRect.xy) / barRect.zw;
    float column = bar.x * 48.0;
    float level = texture2D(levels, vec2((floor(column) + 0.5) / 48.0, 0.5)).r;
    float h = level * 190.0;
    float side = abs(fract(column) - 0.5);
    float alpha = step(0.5, h) * (1.0 - smoothstep(h - 0.5, h + 0.5, (1.0 - bar.y) * 190.0))
        * (1.0 - smoothstep(0.39, 0.43, side));
    alpha *= step(0.0, bar.x) * step(bar.x, 1.0) * step(0.0, bar.y) * step(bar.y, 1.0);
    vec3 color = mix(inkColor * wave, vec3(1.0 - 0.15 * wave), alpha);
    gl_FragColor = vec4(color, 1.0) * openfl_Alphav;
}
