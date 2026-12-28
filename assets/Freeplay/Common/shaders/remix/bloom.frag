#pragma header
uniform vec2 u_samples;
uniform vec2 u_size;
uniform float u_brightness;
uniform vec3 u_tint;
uniform float u_threshold;
uniform float u_range;
uniform float u_alphaBloom;
uniform float u_preserveBlack;

float highlight(vec4 color)
{
    return clamp((dot(color.rgb, vec3(0.2126, 0.7152, 0.0722)) - u_threshold + u_range) / (2.0 * u_range), 0.0, 1.0);
}

vec4 bloomPass(vec2 uv, vec4 center)
{
    vec2 stepSize = u_size / openfl_TextureSize;
    float light = highlight(center);
    float total = length(center.rgb);
    vec4 color = center * (total * light);
    if(u_samples.x <= 2.0 && u_samples.y <= 2.0)
    {
        if(light <= 0.0) return vec4(0.0);
        for(int y = -1; y <= 1; y++)
            for(int x = -1; x <= 1; x++)
                if(x != 0 || y != 0)
                    total += length(texture2D(bitmap, uv + vec2(float(x), float(y)) * stepSize * 0.5).rgb);
    }
    else
    {
        for(int y = -1; y <= 1; y++)
            for(int x = -1; x <= 1; x++)
            {
                if(x == 0 && y == 0) continue;
                vec4 sampleColor = texture2D(bitmap, uv + vec2(float(x), float(y)) * stepSize * 0.25);
                float weight = length(sampleColor.rgb);
                total += weight;
                float kernel = x == 0 || y == 0 ? 0.0625 : 0.00735931288;
                color += sampleColor * (weight * highlight(sampleColor) * kernel);
            }
        if(all(equal(color, vec4(0.0)))) return vec4(0.0);
        vec2 outer = stepSize * 0.5;
        total += 4.0 * (length(texture2D(bitmap, uv + outer).rgb)
            + length(texture2D(bitmap, uv - outer).rgb)
            + length(texture2D(bitmap, uv + vec2(outer.x, -outer.y)).rgb)
            + length(texture2D(bitmap, uv + vec2(-outer.x, outer.y)).rgb));
    }
    return color / max(total, 0.0001);
}

void main()
{
    vec2 uv = openfl_TextureCoordv;
    vec4 tex = texture2D(bitmap, uv);
    float peak = max(tex.r, max(tex.g, tex.b));
    if(u_brightness <= 0.0 || (u_preserveBlack >= 1.0 && peak <= 0.0))
    {
        gl_FragColor = tex;
        return;
    }
    vec4 bloom = bloomPass(uv, tex) * 10.0;
    bloom.rgb *= u_tint * u_brightness;
    bloom *= mix(1.0, smoothstep(0.0, 0.01, peak), u_preserveBlack);
    gl_FragColor = tex + bloom;
    gl_FragColor.a = mix(tex.a, max(tex.a, clamp(bloom.a * u_brightness, 0.0, 1.0)), u_alphaBloom);
}
