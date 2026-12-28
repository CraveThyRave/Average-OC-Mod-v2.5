#pragma header
#pragma format R8G8B8A8_SRGB

uniform int uFrame;
uniform float uInterlace;
uniform float effectStrength;
uniform vec4 effectArea;
uniform vec2 effectTextureOffset;

void main()
{
    vec2 uv = openfl_TextureCoordv;
    vec4 original = texture2D(bitmap, uv);
    vec2 pixelPosition = uv * openfl_TextureSize + effectTextureOffset;
    if(effectStrength <= 0.0001 || (effectArea.z > effectArea.x && (pixelPosition.x < effectArea.x || pixelPosition.y < effectArea.y || pixelPosition.x > effectArea.z || pixelPosition.y > effectArea.w))) { gl_FragColor = original; return; }
    if(original.a == 0.0) { gl_FragColor = vec4(0.0); return; }
    float pixel = 1.0 / openfl_TextureSize.x;
    float phase = 1.0 - 2.0 * mod(floor(pixelPosition.x) + floor(pixelPosition.y) + float(uFrame), 2.0);
    vec3 luma = vec3(0.2989, 0.5870, 0.1140);
    vec3 modulation = uInterlace == 1.0 ? phase * vec3(0.2115, -0.5229, 0.3114) : vec3(0.0);
    vec3 even = texture2D(bitmap, uv - vec2(27.1733096673 * pixel, 0.0)).rgb * -0.0020839980;
    vec3 odd = texture2D(bitmap, uv - vec2(26.560299027 * pixel, 0.0)).rgb * -0.0020177440;
    even += texture2D(bitmap, uv - vec2(20.2818807096 * pixel, 0.0)).rgb * 0.0030124800;
    odd += texture2D(bitmap, uv - vec2(20.3958241215 * pixel, 0.0)).rgb * 0.0030078940;
    even += texture2D(bitmap, uv - vec2(16.5 * pixel, 0.0)).rgb * 0.0005068040;
    odd += texture2D(bitmap, uv - vec2(15.5 * pixel, 0.0)).rgb * 0.0026789220;
    even += texture2D(bitmap, uv - vec2(14.5 * pixel, 0.0)).rgb * 0.0058659440;
    odd += texture2D(bitmap, uv - vec2(13.5 * pixel, 0.0)).rgb * 0.0079669700;
    even += texture2D(bitmap, uv - vec2(12.5 * pixel, 0.0)).rgb * 0.0060533660;
    odd += texture2D(bitmap, uv - vec2(11.5 * pixel, 0.0)).rgb * -0.0022041120;
    even += texture2D(bitmap, uv - vec2(10.5 * pixel, 0.0)).rgb * -0.0167460520;
    odd += texture2D(bitmap, uv - vec2(9.5 * pixel, 0.0)).rgb * -0.0337954000;
    even += texture2D(bitmap, uv - vec2(8.5 * pixel, 0.0)).rgb * -0.0458289600;
    odd += texture2D(bitmap, uv - vec2(7.5 * pixel, 0.0)).rgb * -0.0432846940;
    even += texture2D(bitmap, uv - vec2(6.5 * pixel, 0.0)).rgb * -0.0177265460;
    odd += texture2D(bitmap, uv - vec2(5.5 * pixel, 0.0)).rgb * 0.0345439140;
    even += texture2D(bitmap, uv - vec2(4.5 * pixel, 0.0)).rgb * 0.1098438400;
    odd += texture2D(bitmap, uv - vec2(3.5 * pixel, 0.0)).rgb * 0.1966851580;
    even += texture2D(bitmap, uv - vec2(2.5 * pixel, 0.0)).rgb * 0.2780885620;
    odd += texture2D(bitmap, uv - vec2(1.5 * pixel, 0.0)).rgb * 0.3361116640;
    even += texture2D(bitmap, uv - vec2(0.5 * pixel, 0.0)).rgb * 0.1785714290;
    float signal = dot(even, luma + modulation) + dot(odd, luma - modulation);
    float scale = clamp(max(signal, 0.0) / max(dot(original.rgb, luma), 0.001), 0.0, 2.0);
    vec3 color = clamp(original.rgb * scale, 0.0, 1.0);
    gl_FragColor = vec4(mix(original.rgb, color, clamp(effectStrength, 0.0, 1.0)), original.a);
}
