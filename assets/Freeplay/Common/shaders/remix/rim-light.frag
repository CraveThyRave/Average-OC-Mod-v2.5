#pragma header
uniform vec2 thickness;
uniform vec3 lightColor;
void main() {
    vec2 uv = openfl_TextureCoordv;
    float shape = texture2D(bitmap, uv).a;
    vec2 reach = thickness * 4.0 / openfl_TextureSize;
    float inside = texture2D(bitmap, uv - reach).a;
    float rim = max(0.0, shape - inside) * 0.20 * openfl_Alphav;
    gl_FragColor = vec4(lightColor * rim, rim);
}
