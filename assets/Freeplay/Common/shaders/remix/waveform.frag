#pragma header
uniform vec2 renderSize;
uniform sampler2D lineTexture;
uniform vec4 lineFrame;
uniform vec2 lineSize;
float levelAt(float column)
{
    float x = (clamp(column, 0.0, 31.0) * 511.0 / 31.0 + 0.5) / 512.0;
    float value = texture2D(bitmap, vec2(x, 0.5)).r - 128.0 / 255.0;
    return value / (0.03 + abs(value)) * 0.42;
}
void main()
{
    vec2 uv = openfl_TextureCoordv;
    float column = uv.x * 31.0;
    float left = floor(column);
    float a = levelAt(left - 1.0);
    float b = levelAt(left);
    float c = levelAt(left + 1.0);
    float d = levelAt(left + 2.0);
    float t = fract(column);
    float quadratic = 2.0 * a - 5.0 * b + 4.0 * c - d;
    float cubic = 3.0 * b - a - 3.0 * c + d;
    float height = 0.5 - 0.5 * (2.0 * b + (c - a) * t + quadratic * t * t + cubic * t * t * t);
    float slope = -0.5 * ((c - a) + 2.0 * quadratic * t + 3.0 * cubic * t * t) * renderSize.y * 31.0 / renderSize.x;
    float thickness = lineSize.y * renderSize.x / lineSize.x;
    float localY = 0.5 + (uv.y - height) * renderSize.y / (sqrt(1.0 + slope * slope) * thickness);
    if(localY < 0.0 || localY > 1.0) { gl_FragColor = vec4(0.0); return; }
    vec4 stroke = texture2D(lineTexture, lineFrame.xy + vec2(uv.x, localY) * lineFrame.zw);
    float paper = smoothstep(0.45, 0.95, dot(stroke.rgb, vec3(0.299, 0.587, 0.114)));
    float alpha = stroke.a * (1.0 - paper);
    gl_FragColor = vec4(vec3(alpha), alpha) * openfl_Alphav;
}
