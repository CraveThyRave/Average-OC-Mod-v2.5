#pragma header
uniform float radius;
uniform float entering;
uniform vec2 origin;
uniform vec2 screenSize;
void main()
{
    vec2 pixel = openfl_TextureCoordv * screenSize;
    vec2 center = (floor(pixel / 40.0) + 0.5) * 40.0;
    vec2 cell = abs(fract(pixel / 40.0) - 0.5);
    float target = distance(center, origin) + max(cell.x, cell.y) * 96.0;
    float revealed = step(target, radius);
    float coverage = mix(revealed, 1.0 - revealed, entering);
    if(coverage <= 0.0) { gl_FragColor = vec4(0.0); return; }
    gl_FragColor = flixel_texture2D(bitmap, openfl_TextureCoordv) * coverage;
}
