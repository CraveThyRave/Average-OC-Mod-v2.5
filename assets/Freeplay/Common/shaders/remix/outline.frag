#pragma header
uniform vec2 thickness;
void main()
{
    vec2 uv = openfl_TextureCoordv;
    float a = texture2D(bitmap, uv).a;
    if(a >= 1.0) { gl_FragColor = vec4(openfl_Alphav); return; }
    vec2 stepSize = thickness / openfl_TextureSize;
    a = max(a, texture2D(bitmap, uv + vec2(1.0000000000, 0.0000000000) * stepSize).a);
    a = max(a, texture2D(bitmap, uv + vec2(0.5000000000, 0.0000000000) * stepSize).a);
    a = max(a, texture2D(bitmap, uv + vec2(0.8660254036, 0.5000000003) * stepSize).a);
    a = max(a, texture2D(bitmap, uv + vec2(0.3535533904, 0.3535533908) * stepSize).a);
    a = max(a, texture2D(bitmap, uv + vec2(0.4999999993, 0.8660254042) * stepSize).a);
    if(a >= 1.0) { gl_FragColor = vec4(openfl_Alphav); return; }
    a = max(a, texture2D(bitmap, uv + vec2(-0.0000000012, 1.0000000000) * stepSize).a);
    a = max(a, texture2D(bitmap, uv + vec2(-0.0000000006, 0.5000000000) * stepSize).a);
    a = max(a, texture2D(bitmap, uv + vec2(-0.5000000014, 0.8660254030) * stepSize).a);
    a = max(a, texture2D(bitmap, uv + vec2(-0.3535533912, 0.3535533900) * stepSize).a);
    a = max(a, texture2D(bitmap, uv + vec2(-0.8660254048, 0.4999999983) * stepSize).a);
    if(a >= 1.0) { gl_FragColor = vec4(openfl_Alphav); return; }
    a = max(a, texture2D(bitmap, uv + vec2(-1.0000000000, -0.0000000024) * stepSize).a);
    a = max(a, texture2D(bitmap, uv + vec2(-0.5000000000, -0.0000000012) * stepSize).a);
    a = max(a, texture2D(bitmap, uv + vec2(-0.8660254024, -0.5000000024) * stepSize).a);
    a = max(a, texture2D(bitmap, uv + vec2(-0.3535533895, -0.3535533917) * stepSize).a);
    a = max(a, texture2D(bitmap, uv + vec2(-0.4999999972, -0.8660254054) * stepSize).a);
    if(a >= 1.0) { gl_FragColor = vec4(openfl_Alphav); return; }
    a = max(a, texture2D(bitmap, uv + vec2(0.0000000036, -1.0000000000) * stepSize).a);
    a = max(a, texture2D(bitmap, uv + vec2(0.0000000018, -0.5000000000) * stepSize).a);
    a = max(a, texture2D(bitmap, uv + vec2(0.5000000035, -0.8660254018) * stepSize).a);
    a = max(a, texture2D(bitmap, uv + vec2(0.3535533921, -0.3535533891) * stepSize).a);
    a = max(a, texture2D(bitmap, uv + vec2(0.8660254060, -0.4999999962) * stepSize).a);
    if(a >= 1.0) { gl_FragColor = vec4(openfl_Alphav); return; }
    gl_FragColor = vec4(vec3(a), a) * openfl_Alphav;
}
