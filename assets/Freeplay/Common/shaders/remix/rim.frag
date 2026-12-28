#pragma header
uniform vec4 bounds;
uniform vec3 rim;
uniform vec3 paper;
uniform float flatPaper;
void main()
{
    vec4 source = flixel_texture2D(bitmap, openfl_TextureCoordv);
    if(source.a <= 0.0) { gl_FragColor = vec4(0.0); return; }
    vec2 pixel = openfl_TextureCoordv * openfl_TextureSize;
    float shade = smoothstep(0.84, 0.99, dot(source.rgb / max(source.a, 0.001), vec3(0.299, 0.587, 0.114)));
    float edge = min(min(pixel.x - bounds.x, bounds.z - pixel.x), min(pixel.y - bounds.y, bounds.w - pixel.y));
    float light = smoothstep(-0.40, 1.0, openfl_TextureCoordv.x - openfl_TextureCoordv.y * 0.35);
    vec3 litRim = rim * mix(0.52, 1.08, light);
    vec3 ink = paper * 0.36 + vec3(0.012, 0.003, 0.020) * (1.0 - light);
    vec3 color = mix(mix(litRim, ink, shade), ink, flatPaper);
    color = mix(color, litRim, 1.0 - smoothstep(1.0, 2.0, edge));
    gl_FragColor = vec4(color * source.a, source.a);
}
