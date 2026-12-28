#pragma header
uniform float contrast;
uniform float exposure;
uniform float exposureScale;
void main()
{
    vec4 source = texture2D(bitmap, openfl_TextureCoordv);
    if(source.a <= 0.0) { gl_FragColor = vec4(0.0); return; }
    if(max(source.r, max(source.g, source.b)) <= 0.0) { gl_FragColor = source; return; }
    vec3 color = source.rgb / max(source.a, 0.001);
    color = (1.0 - exp(-pow(max(color, vec3(0.0)), vec3(contrast)) * exposure)) * exposureScale;
    float luminance = dot(color, vec3(0.2126, 0.7152, 0.0722));
    color = clamp(vec3(luminance) + (color - vec3(luminance)) * 1.4, 0.0, 1.0);
    gl_FragColor = vec4(color * source.a, source.a);
}
