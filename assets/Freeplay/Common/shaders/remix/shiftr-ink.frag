#pragma header
uniform vec2 thickness;
uniform vec2 blurSize;
uniform float silhouette;
uniform float compactOutline;
uniform vec4 frameBounds;
uniform vec2 rimOffset;
float spriteAlpha(vec2 uv)
{
    vec2 outside = max(frameBounds.xy - uv, uv - frameBounds.zw) * openfl_TextureSize;
    if(max(outside.x, outside.y) >= 0.5) return 0.0;
    vec2 edge = clamp(vec2(0.5) - outside, 0.0, 1.0);
    vec2 halfPixel = 0.5 / openfl_TextureSize;
    return texture2D(bitmap, clamp(uv, frameBounds.xy + halfPixel, frameBounds.zw - halfPixel)).a * edge.x * edge.y;
}
float sampleAlpha(vec2 uv, bool safe)
{
    if(safe) return texture2D(bitmap, uv).a;
    return spriteAlpha(uv);
}
float outlineAlpha(vec2 uv, float a)
{
    if(a >= 1.0) return a;
    vec2 stepSize = thickness / openfl_TextureSize;
    vec2 margin = stepSize + 0.5 / openfl_TextureSize;
    bool safe = all(greaterThanEqual(uv, frameBounds.xy + margin)) && all(lessThanEqual(uv, frameBounds.zw - margin));
    vec2 dx = vec2(stepSize.x, 0.0);
    vec2 dy = vec2(0.0, stepSize.y);
    a = max(a, sampleAlpha(uv + dx, safe));
    a = max(a, sampleAlpha(uv - dx, safe));
    a = max(a, sampleAlpha(uv + dy, safe));
    a = max(a, sampleAlpha(uv - dy, safe));
    if(a >= 1.0) return a;
    vec2 shallow = stepSize * vec2(0.8660254038, 0.5);
    vec2 steep = stepSize * vec2(0.5, 0.8660254038);
    a = max(a, sampleAlpha(uv + shallow, safe));
    a = max(a, sampleAlpha(uv - shallow, safe));
    a = max(a, sampleAlpha(uv + vec2(shallow.x, -shallow.y), safe));
    a = max(a, sampleAlpha(uv + vec2(-shallow.x, shallow.y), safe));
    a = max(a, sampleAlpha(uv + steep, safe));
    a = max(a, sampleAlpha(uv - steep, safe));
    a = max(a, sampleAlpha(uv + vec2(steep.x, -steep.y), safe));
    a = max(a, sampleAlpha(uv + vec2(-steep.x, steep.y), safe));
    if(a >= 1.0) return a;
    a = max(a, sampleAlpha(uv + dx * 0.5, safe));
    a = max(a, sampleAlpha(uv - dx * 0.5, safe));
    a = max(a, sampleAlpha(uv + dy * 0.5, safe));
    a = max(a, sampleAlpha(uv - dy * 0.5, safe));
    if(compactOutline > 0.5 || a >= 1.0) return a;
    vec2 diagonal = stepSize * 0.3535533906;
    a = max(a, sampleAlpha(uv + diagonal, safe));
    a = max(a, sampleAlpha(uv - diagonal, safe));
    a = max(a, sampleAlpha(uv + vec2(diagonal.x, -diagonal.y), safe));
    a = max(a, sampleAlpha(uv + vec2(-diagonal.x, diagonal.y), safe));
    return a;
}
void main()
{
    vec2 uv = openfl_TextureCoordv;
    if(silhouette > 0.5)
    {
        vec2 blur = blurSize / openfl_TextureSize * 0.5;
        vec2 margin = blur + 0.5 / openfl_TextureSize;
        float alpha;
        if(all(greaterThanEqual(uv, frameBounds.xy + margin)) && all(lessThanEqual(uv, frameBounds.zw - margin)))
        {
            alpha = texture2D(bitmap, uv).a * 0.25;
            alpha += texture2D(bitmap, uv + vec2(blur.x, 0.0)).a * 0.125;
            alpha += texture2D(bitmap, uv - vec2(blur.x, 0.0)).a * 0.125;
            alpha += texture2D(bitmap, uv + vec2(0.0, blur.y)).a * 0.125;
            alpha += texture2D(bitmap, uv - vec2(0.0, blur.y)).a * 0.125;
            alpha += texture2D(bitmap, uv + blur).a * 0.0625;
            alpha += texture2D(bitmap, uv - blur).a * 0.0625;
            alpha += texture2D(bitmap, uv + vec2(blur.x, -blur.y)).a * 0.0625;
            alpha += texture2D(bitmap, uv + vec2(-blur.x, blur.y)).a * 0.0625;
        }
        else
        {
            alpha = spriteAlpha(uv) * 0.25;
            alpha += spriteAlpha(uv + vec2(blur.x, 0.0)) * 0.125;
            alpha += spriteAlpha(uv - vec2(blur.x, 0.0)) * 0.125;
            alpha += spriteAlpha(uv + vec2(0.0, blur.y)) * 0.125;
            alpha += spriteAlpha(uv - vec2(0.0, blur.y)) * 0.125;
            alpha += spriteAlpha(uv + blur) * 0.0625;
            alpha += spriteAlpha(uv - blur) * 0.0625;
            alpha += spriteAlpha(uv + vec2(blur.x, -blur.y)) * 0.0625;
            alpha += spriteAlpha(uv + vec2(-blur.x, blur.y)) * 0.0625;
        }
        float value = silhouette > 1.5 ? alpha : 0.0;
        gl_FragColor = vec4(value, value, value, alpha) * openfl_Alphav;
        return;
    }
    vec2 distanceOutside = max(frameBounds.xy - uv, uv - frameBounds.zw) * openfl_TextureSize;
    if(any(greaterThan(distanceOutside, thickness + vec2(0.51))))
    {
        gl_FragColor = vec4(0.0);
        return;
    }
    float shape = spriteAlpha(uv);
    float outline = outlineAlpha(uv, shape) * (1.0 - shape);
    float inside = shape > 0.0 ? spriteAlpha(uv - rimOffset / openfl_TextureSize) : 0.0;
    float rim = max(0.0, shape - inside) * 0.20;
    float alpha = outline * (1.0 - rim) + rim;
    vec3 color = vec3(outline * (1.0 - rim)) + vec3(1.0, 0.95, 0.88) * rim;
    gl_FragColor = vec4(color, alpha) * openfl_Alphav;
}
