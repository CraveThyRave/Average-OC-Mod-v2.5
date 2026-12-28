#pragma header

uniform float effectStrength;
uniform vec4 effectArea;
uniform vec2 effectTextureSize;
uniform vec2 effectTextureOffset;

vec3 curve(vec3 value)
{
    vec3 base = 2.0 * min(value, 1.0 - value);
    base = vec3(pow(base.r, 2.1), pow(base.g, 2.3), base.b * base.b) * 0.5;
    base = mix(1.0 - base, base, step(value, vec3(0.5)));
    return vec3(base.r, pow(base.g, 0.85), pow(base.b, 0.8));
}

float flareSample(vec2 uv, vec2 offset, float threshold)
{
    float a = texture2D(bitmap, uv + offset).r;
    float b = texture2D(bitmap, uv - offset).r;
    return step(threshold, max(a, b));
}

void main()
{
    vec2 texUV = openfl_TextureCoordv;
    vec4 original = texture2D(bitmap, texUV);
    float strength = clamp(effectStrength, 0.0, 1.0);
    vec2 pixelPosition = texUV * openfl_TextureSize + effectTextureOffset;
    if(strength <= 0.001 || (effectArea.z > effectArea.x && (pixelPosition.x < effectArea.x || pixelPosition.y < effectArea.y || pixelPosition.x > effectArea.z || pixelPosition.y > effectArea.w))) { gl_FragColor = original; return; }
    if(original.a == 0.0) { gl_FragColor = vec4(0.0); return; }
    vec2 sourceSize = effectTextureSize.x > 0.0 ? effectTextureSize : openfl_TextureSize;
    if(pixelPosition.y < 0.1 * sourceSize.y || pixelPosition.y > 0.9 * sourceSize.y)
    {
        gl_FragColor = vec4(original.rgb * (1.0 - strength), original.a);
        return;
    }
    vec2 texel = 1.0 / openfl_TextureSize;
    vec2 dx = vec2(texel.x, 0.0);
    vec2 separated = vec2(texture2D(bitmap, texUV - dx).r, texture2D(bitmap, texUV + dx).b) * 0.75;
    separated += vec2(texture2D(bitmap, texUV - 2.5 * dx).r, texture2D(bitmap, texUV + 2.5 * dx).b) * 0.1875;
    separated += vec2(texture2D(bitmap, texUV - 4.0 * dx).r, texture2D(bitmap, texUV + 4.0 * dx).b) * 0.046875;
    separated += vec2(texture2D(bitmap, texUV - 5.5 * dx).r, texture2D(bitmap, texUV + 5.5 * dx).b) * 0.01171875;
    vec3 color = vec3(separated.x, original.g * 0.9961, separated.y) * 0.97;
    vec3 mapped = (2.51 * color + 0.03) / (color * (2.43 * color + 0.59) + 0.14);
    color *= 0.4 + mapped * 0.6;
    vec3 powered = pow(color, vec3(2.2));
    float glow = 1.08 + 1.0799784 * smoothstep(0.58, 0.78, dot(powered, vec3(1.0 / 3.0)));
    color = mix(color, clamp(0.02 + powered * glow, 0.0, 1.0), 0.5);
    color = mix(color, curve(color), 0.45);
    float flare = step(0.94, original.r);
    vec2 flareStep = (sourceSize * texel) / 300.0;
    flare += flareSample(texUV, vec2(flareStep.x * 0.5, 0.0), 0.98465018) * 2.0;
    flare += flareSample(texUV, vec2(flareStep.x * 1.5, 0.0), 0.98465018) * 0.8571428571;
    flare += flareSample(texUV, vec2(flareStep.x * 2.9666666667, 0.0), 0.98465018) * 1.4285714286;
    flare += flareSample(texUV, vec2(flareStep.x * 4.9545454545, 0.0), 0.98465018) * 1.0476190476;
    flare += flareSample(texUV, vec2(flareStep.x * 6.9285714286, 0.0), 0.98465018) * 0.6666666667;
    flare += flareSample(texUV, vec2(flareStep.x * 8.8333333333, 0.0), 0.98465018) * 0.2857142857;
    flare += flareSample(texUV, vec2(0.0, flareStep.y * 0.7337398374), 0.99845431) * 0.4392857143;
    flare += flareSample(texUV, vec2(0.0, flareStep.y * 2.7177419355), 0.99845431) * 0.2214285714;
    flare += flareSample(texUV, vec2(0.0, flareStep.y * 4.7065217391), 0.99845431) * 0.1642857143;
    color += flare * vec3(0.03025, 0.01375, 0.055);
    color *= vec3(0.9744, 0.9552, 1.032);
    gl_FragColor = vec4(mix(original.rgb, color, strength), original.a);
}
