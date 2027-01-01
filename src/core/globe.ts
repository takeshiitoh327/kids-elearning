import {
  LinearMipmapLinearFilter,
  Mesh,
  OrthographicCamera,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  WebGLRenderer,
} from 'three'

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;

  void main() {
    vUv = uv;
    // 鏡頭固定不轉，所以用世界座標的法線就能算日照和邊緣
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform sampler2D map;
  uniform vec3 sunDirection;
  varying vec2 vUv;
  varying vec3 vNormal;

  void main() {
    vec3 normal = normalize(vNormal);
    // 衛星影像的海洋很暗，提亮後小孩比較好認
    vec3 surface = pow(texture2D(map, vUv).rgb, vec3(0.58)) * 1.3;

    float facing = dot(normal, sunDirection);
    // 交界只留窄窄的漸層，一半亮、一半暗要一眼看得出來
    float daylight = smoothstep(-0.06, 0.1, facing);
    vec3 day = surface * (0.85 + 0.25 * max(facing, 0.0));
    vec3 night = surface * vec3(0.025, 0.035, 0.075) + vec3(0.002, 0.004, 0.014);
    vec3 color = mix(night, day, daylight);

    // 邊緣加一圈淡藍光，晚上那半邊才不會和背景混在一起
    float rim = pow(1.0 - clamp(normal.z, 0.0, 1.0), 3.0);
    color += vec3(0.12, 0.3, 0.7) * rim * mix(0.25, 0.6, daylight);

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`

export interface GlobePlacement {
  /** 舞台寬高，單位是 CSS 像素 */
  width: number
  height: number
  /** 地球中心與半徑，單位是 CSS 像素，左上角為原點 */
  centerX: number
  centerY: number
  radius: number
}

/** 三科共用的地球：貼圖、日照、擺放位置。太陽固定在左邊。 */
export class Globe {
  private readonly renderer: WebGLRenderer
  private readonly scene = new Scene()
  // 正交鏡頭：剛好看到半顆地球，而且 1 單位等於 1 個 CSS 像素，方便和 HTML 對位
  private readonly camera = new OrthographicCamera()
  private readonly mesh: Mesh<SphereGeometry, ShaderMaterial>

  /** 裝置無法建立 WebGL2 時會丟出錯誤 */
  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
    this.renderer.setClearColor(0x000000, 0)

    const material = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        map: { value: null },
        sunDirection: { value: new Vector3(-1, 0, 0) },
      },
    })
    this.mesh = new Mesh(new SphereGeometry(1, 96, 64), material)
    this.scene.add(this.mesh)
  }

  async loadTexture(url: string): Promise<void> {
    const texture = await new TextureLoader().loadAsync(url)
    texture.colorSpace = SRGBColorSpace
    texture.minFilter = LinearMipmapLinearFilter
    texture.anisotropy = Math.min(4, this.renderer.capabilities.getMaxAnisotropy())
    this.mesh.material.uniforms.map!.value = texture
  }

  place({ width, height, centerX, centerY, radius }: GlobePlacement): void {
    // 解析度最多 2 倍，再高肉眼看不出來，只會拖慢手機
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.setSize(width, height, false)

    this.camera.left = -centerX
    this.camera.right = width - centerX
    this.camera.top = centerY
    this.camera.bottom = centerY - height
    this.camera.near = 1
    this.camera.far = radius * 4
    this.camera.position.z = radius * 2
    this.camera.updateProjectionMatrix()
    this.mesh.scale.setScalar(radius)
  }

  render(rotation: number): void {
    this.mesh.rotation.y = rotation
    this.renderer.render(this.scene, this.camera)
  }
}
