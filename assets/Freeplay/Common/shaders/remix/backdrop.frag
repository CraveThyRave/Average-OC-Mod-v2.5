#pragma header
uniform vec3 sourceDark;
uniform vec3 sourceLight;
uniform vec3 shadeDark;
uniform vec3 shadeLight;
void main()
{
    vec2 uv = openfl_TextureCoordv;
    vec4 source = flixel_texture2D(bitmap, uv);
    if(source.a <= 0.0) { gl_FragColor = vec4(0.0); return; }
    vec3 original = source.rgb / max(source.a, 0.001);
    float checker = step(distance(original, sourceLight), distance(original, sourceDark));
    vec2 delta = (uv - vec2(1.14, 0.16)) * vec2(1.1, 0.88);
    float key = exp(-dot(delta, delta) * 2.6);
    float beam = 1.0 - smoothstep(0.05, 0.68, abs(uv.y - 0.12 - uv.x * 0.28));
    float haze = key * sqrt(key) * (0.70 + 0.30 * beam);
    vec2 bounceDelta = (uv - vec2(0.23, 0.90)) * vec2(1.0, 0.8);
    float bounce = exp(-dot(bounceDelta, bounceDelta) * 9.0);
    vec3 color = mix(shadeDark, shadeLight, checker) * (0.30 + 0.50 * key);
    color += vec3(0.47, 0.96, 0.91) * haze * (0.82 + 0.18 * checker);
    color += vec3(0.085, 0.008, 0.095) * bounce;
    gl_FragColor = vec4(color * source.a, source.a);
}
