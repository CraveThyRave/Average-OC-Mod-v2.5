#pragma header
uniform vec3 ink;
uniform vec3 fill;
uniform float hollow;
uniform float kind;
uniform float cue;
uniform vec4 frameBounds;
float sampleAlpha(vec2 uv)
{
    if(uv.x < frameBounds.x || uv.y < frameBounds.y || uv.x > frameBounds.z || uv.y > frameBounds.w) return 0.0;
    return texture2D(bitmap, uv).a;
}
void main()
{
    vec2 uv = openfl_TextureCoordv;
    vec4 p = texture2D(bitmap, uv);
    float inner = p.a;
    for(int i = 0; i < 16; i++)
    {
        float angle = float(i) * 0.392699082;
        inner = min(inner, sampleAlpha(uv + vec2(cos(angle), sin(angle)) * 4.0 / openfl_TextureSize));
    }
    float edge = max(0.0, p.a - inner);
    vec2 pixel = (uv - frameBounds.xy) * openfl_TextureSize;
    vec2 local = (uv - frameBounds.xy) / max(frameBounds.zw - frameBounds.xy, vec2(0.00001));
    float dash = 1.0 - smoothstep(0.35, 0.55, fract((pixel.x + pixel.y) / 14.0));
    float a = mix(p.a, edge * mix(0.45, 1.0, dash), hollow);
    vec3 source = p.rgb / max(p.a, 0.0001);
    float detail = max(source.r, max(source.g, source.b));
    float filled = smoothstep(0.18, 0.65, detail);
    vec3 color = mix(ink, fill, filled);
    float pattern = 0.0;
    if(kind < 0.5)
        pattern = 1.0 - smoothstep(0.08, 0.16, abs(fract((local.x + local.y) * 3.0) - 0.5));
    else if(kind < 1.5)
        pattern = 1.0 - smoothstep(0.035, 0.065, abs(abs(local.y - 0.5) - 0.14));
    else
        pattern = 1.0 - smoothstep(0.08, 0.12, length(local - vec2(0.5)));
    color = mix(color, ink, pattern * filled * 0.65);
    color = mix(color, fill, edge * cue * 0.25);
    color = mix(color, fill, hollow);
    gl_FragColor = vec4(color * a, a) * openfl_Alphav;
}
