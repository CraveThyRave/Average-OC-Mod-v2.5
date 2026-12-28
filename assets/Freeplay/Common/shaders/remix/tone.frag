#pragma header
uniform float amount;
uniform float grainTime;
float luminance(vec3 color)
{
    return dot(color, vec3(0.299, 0.587, 0.114));
}
void main()
{
    vec2 uv = openfl_TextureCoordv;
    vec4 source = flixel_texture2D(bitmap, uv);
    if(source.a <= 0.0 || amount <= 0.0) { gl_FragColor = source; return; }
    vec3 color = source.rgb / source.a;
    float light = luminance(color);
    float peak = max(color.r, max(color.g, color.b));
    float low = min(color.r, min(color.g, color.b));
    float saturation = (peak - low) / max(peak, 0.001);
    float cool = smoothstep(0.03, 0.16, (color.g - color.r) / max(peak, 0.001)) * smoothstep(0.20, 0.55, saturation);
    vec3 violet = mix(vec3(0.020, 0.010, 0.043), vec3(0.62, 0.19, 0.73), smoothstep(0.035, 0.78, light));
    violet = mix(violet, vec3(0.83, 0.96, 0.95), smoothstep(0.68, 0.96, light));
    float magenta = smoothstep(0.10, 0.42, (min(color.r, color.b) - color.g) / max(peak, 0.001)) * saturation;
    vec3 toned = mix(color, violet, 0.76 * (1.0 - cool) * (1.0 - magenta * 0.88));
    float key = smoothstep(-0.50, 1.05, uv.x - uv.y * 0.52);
    toned *= mix(0.70, 1.13, key);
    float ink = smoothstep(0.008, 0.13, light);
    toned *= mix(0.28, 1.0, ink);
    vec2 texel = vec2(1.8) / openfl_TextureSize;
    vec4 rightPixel = texture2D(bitmap, uv + vec2(texel.x, -texel.y * 0.45));
    vec4 topPixel = texture2D(bitmap, uv - vec2(0.0, texel.y));
    float rightLight = luminance(rightPixel.rgb / max(rightPixel.a, 0.001));
    float topLight = luminance(topPixel.rgb / max(topPixel.a, 0.001));
    float edge = smoothstep(0.055, 0.28, max(light - rightLight, (light - topLight) * 0.75));
    float rim = edge * smoothstep(0.055, 0.23, light) * (0.34 + key * 0.50);
    toned = mix(toned, vec3(0.56, 1.0, 0.92), rim);
    vec2 pixel = floor(uv * openfl_TextureSize);
    vec2 seed = pixel + floor(grainTime * 24.0) * vec2(19.0, 7.0);
    float grain = fract(sin(dot(seed, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    float tintGrain = fract(sin(dot(seed, vec2(39.346, 11.135))) * 47453.5453) - 0.5;
    toned += grain * (0.040 + 0.055 * sqrt(max(light, 0.0)));
    toned += vec3(0.025, -0.013, 0.029) * tintGrain * ink;
    toned = clamp(toned, 0.0, 1.0);
    gl_FragColor = vec4(mix(color, toned, amount) * source.a, source.a);
}
