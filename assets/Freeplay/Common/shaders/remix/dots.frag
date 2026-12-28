#pragma header
uniform sampler2D patternTexture;
uniform vec2 panelSize;
uniform vec2 patternSize;
uniform vec2 scrollPixels;
uniform vec3 green;
uniform vec3 cyan;
uniform vec3 paper;
void main()
{
    vec2 uv = openfl_TextureCoordv;
    vec4 maskPixel = flixel_texture2D(bitmap, uv);
    if(maskPixel.a <= 0.0) { gl_FragColor = vec4(0.0); return; }
    vec2 pixel = uv * panelSize - scrollPixels;
    vec4 pattern = texture2D(patternTexture, fract(pixel / patternSize));
    float shade = dot(pattern.rgb / max(pattern.a, 0.001), vec3(0.299, 0.587, 0.114));
    float coverage = 1.0 - smoothstep(0.78, 0.97, shade);
    float greenDot = step(0.48, shade) * (1.0 - step(0.66, shade));
    float key = smoothstep(-0.28, 1.0, uv.x - uv.y * 0.35);
    vec3 ink = paper;
    vec3 pigment = mix(cyan, green, greenDot) * (0.15 + 0.39 * key);
    pigment = mix(pigment, vec3(0.17, 0.10, 0.27), (1.0 - key) * 0.24);
    vec3 color = mix(ink, pigment, coverage);
    gl_FragColor = vec4(color * maskPixel.a, maskPixel.a);
}
