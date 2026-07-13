
export const ThreeDObject = () => {
  // Recalculated Dimensions for Outer Octahedron (scaled up by 20%)
  const outerWidth = 192;      // 160 * 1.2
  const outerHeight = 173.07;  // 144.22 * 1.2 (slant height L = sqrt(144^2 + 96^2))
  const outerBaseOffset = 96;  // 80 * 1.2
  const outerTilt = 56.31;     // Tilt angle is constant

  // Recalculated Dimensions for Inner Octahedron (scaled up by 20%)
  const innerWidth = 120;      // 100 * 1.2
  const innerHeight = 108.17;  // 90.14 * 1.2 (slant height L = sqrt(90^2 + 60^2))
  const innerBaseOffset = 60;  // 50 * 1.2
  const innerTilt = 56.31;

  // Top faces
  const topFaces = [
    { ry: 0, rx: -outerTilt, tz: outerBaseOffset },
    { ry: 90, rx: -outerTilt, tz: outerBaseOffset },
    { ry: 180, rx: -outerTilt, tz: outerBaseOffset },
    { ry: 270, rx: -outerTilt, tz: outerBaseOffset },
  ];

  // Bottom faces
  const bottomFaces = [
    { ry: 0, rx: outerTilt, tz: outerBaseOffset },
    { ry: 90, rx: outerTilt, tz: outerBaseOffset },
    { ry: 180, rx: outerTilt, tz: outerBaseOffset },
    { ry: 270, rx: outerTilt, tz: outerBaseOffset },
  ];

  // Inner top faces
  const innerTopFaces = [
    { ry: 0, rx: -innerTilt, tz: innerBaseOffset },
    { ry: 90, rx: -innerTilt, tz: innerBaseOffset },
    { ry: 180, rx: -innerTilt, tz: innerBaseOffset },
    { ry: 270, rx: -innerTilt, tz: innerBaseOffset },
  ];

  // Inner bottom faces
  const innerBottomFaces = [
    { ry: 0, rx: innerTilt, tz: innerBaseOffset },
    { ry: 90, rx: innerTilt, tz: innerBaseOffset },
    { ry: 180, rx: innerTilt, tz: innerBaseOffset },
    { ry: 270, rx: innerTilt, tz: innerBaseOffset },
  ];

  // Vertices for glowing dots (Outer)
  const outerVertices = [
    { x: 0, y: -144, z: 0 }, // top (120 * 1.2)
    { x: 0, y: 144, z: 0 },  // bottom
    { x: 0, y: 0, z: 96 },   // front (80 * 1.2)
    { x: 96, y: 0, z: 0 },   // right
    { x: 0, y: 0, z: -96 },  // back
    { x: -96, y: 0, z: 0 },  // left
  ];

  // Vertices (Inner)
  const innerVertices = [
    { x: 0, y: -90, z: 0 },  // top (75 * 1.2)
    { x: 0, y: 90, z: 0 },   // bottom
    { x: 0, y: 0, z: 60 },   // front (50 * 1.2)
    { x: 60, y: 0, z: 0 },   // right
    { x: 0, y: 0, z: -60 },  // back
    { x: -60, y: 0, z: 0 },  // left
  ];

  return (
    <div className="relative flex items-center justify-center w-full h-full min-h-[450px] md:min-h-screen scene-3d overflow-hidden select-none">
      {/* Background radial gradient glow behind the 3D shape */}
      <div className="absolute w-[600px] h-[600px] rounded-full bg-radial from-[#C9A84C]/5 to-transparent blur-3xl pointer-events-none" />

      {/* Dashed outer rings (Orbits) */}
      <div className="particle-ring" style={{ animationDelay: '0s' }} />
      <div className="particle-ring" style={{ animationDelay: '-10s', width: '380px', height: '380px', borderStyle: 'dotted', opacity: 0.6 }} />
      <div className="particle-ring" style={{ animationDelay: '-20s', width: '520px', height: '520px', opacity: 0.4 }} />

      {/* SVG Gradients Definition */}
      <svg className="absolute w-0 h-0 pointer-events-none">
        <defs>
          <linearGradient id="goldFaceGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#C9A84C" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#8A6E2D" stopOpacity="0.05" />
          </linearGradient>
          <linearGradient id="goldFaceGradRev" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#C9A84C" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#8A6E2D" stopOpacity="0.05" />
          </linearGradient>
          <linearGradient id="goldInnerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#DFBE64" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#5E4C1F" stopOpacity="0.02" />
          </linearGradient>
        </defs>
      </svg>

      {/* 3D Container */}
      <div className="object-3d">
        {/* ================= OUTER OCTAHEDRON ================= */}
        {/* Top 4 faces */}
        {topFaces.map((f, i) => (
          <div
            key={`outer-top-${i}`}
            className="face-3d"
            style={{
              width: `${outerWidth}px`,
              height: `${outerHeight}px`,
              left: `calc(50% - ${outerWidth / 2}px)`,
              top: `calc(50% - ${outerHeight}px)`,
              transformOrigin: '50% 100%',
              transform: `rotateY(${f.ry}deg) translateZ(${f.tz}px) rotateX(${f.rx}deg)`,
            }}
          >
            <svg width="100%" height="100%" viewBox={`0 0 ${outerWidth} ${outerHeight}`}>
              <polygon
                points={`${outerWidth / 2},0 0,${outerHeight} ${outerWidth},${outerHeight}`}
                fill="url(#goldFaceGrad)"
                stroke="#C9A84C"
                strokeWidth="1.2"
                strokeOpacity="0.45"
              />
            </svg>
          </div>
        ))}

        {/* Bottom 4 faces */}
        {bottomFaces.map((f, i) => (
          <div
            key={`outer-bottom-${i}`}
            className="face-3d"
            style={{
              width: `${outerWidth}px`,
              height: `${outerHeight}px`,
              left: `calc(50% - ${outerWidth / 2}px)`,
              top: `calc(50%)`,
              transformOrigin: '50% 0%',
              transform: `rotateY(${f.ry}deg) translateZ(${f.tz}px) rotateX(${f.rx}deg)`,
            }}
          >
            <svg width="100%" height="100%" viewBox={`0 0 ${outerWidth} ${outerHeight}`}>
              <polygon
                points={`${outerWidth / 2},${outerHeight} 0,0 ${outerWidth},0`}
                fill="url(#goldFaceGradRev)"
                stroke="#C9A84C"
                strokeWidth="1.2"
                strokeOpacity="0.45"
              />
            </svg>
          </div>
        ))}

        {/* Outer Glowing Vertices */}
        {outerVertices.map((v, i) => (
          <div
            key={`outer-vert-${i}`}
            className="absolute rounded-full pointer-events-none"
            style={{
              width: '5px',
              height: '5px',
              background: '#DFBE64',
              boxShadow: '0 0 10px 3px rgba(201, 168, 76, 0.8), 0 0 20px 5px rgba(201, 168, 76, 0.4)',
              left: 'calc(50% - 2.5px)',
              top: 'calc(50% - 2.5px)',
              transform: `translateX(${v.x}px) translateY(${v.y}px) translateZ(${v.z}px)`,
            }}
          />
        ))}

        {/* ================= INNER CORE (COUNTER-ROTATING) ================= */}
        <div className="object-3d-inner">
          {/* Top 4 faces */}
          {innerTopFaces.map((f, i) => (
            <div
              key={`inner-top-${i}`}
              className="face-3d"
              style={{
                width: `${innerWidth}px`,
                height: `${innerHeight}px`,
                left: `calc(50% - ${innerWidth / 2}px)`,
                top: `calc(50% - ${innerHeight}px)`,
                transformOrigin: '50% 100%',
                transform: `rotateY(${f.ry}deg) translateZ(${f.tz}px) rotateX(${f.rx}deg)`,
              }}
            >
              <svg width="100%" height="100%" viewBox={`0 0 ${innerWidth} ${innerHeight}`}>
                <polygon
                  points={`${innerWidth / 2},0 0,${innerHeight} ${innerWidth},${innerHeight}`}
                  fill="url(#goldInnerGrad)"
                  stroke="#C9A84C"
                  strokeWidth="0.8"
                  strokeOpacity="0.25"
                />
              </svg>
            </div>
          ))}

          {/* Bottom 4 faces */}
          {innerBottomFaces.map((f, i) => (
            <div
              key={`inner-bottom-${i}`}
              className="face-3d"
              style={{
                width: `${innerWidth}px`,
                height: `${innerHeight}px`,
                left: `calc(50% - ${innerWidth / 2}px)`,
                top: `calc(50%)`,
                transformOrigin: '50% 0%',
                transform: `rotateY(${f.ry}deg) translateZ(${f.tz}px) rotateX(${f.rx}deg)`,
              }}
            >
              <svg width="100%" height="100%" viewBox={`0 0 ${innerWidth} ${innerHeight}`}>
                <polygon
                  points={`${innerWidth / 2},${innerHeight} 0,0 ${innerWidth},0`}
                  fill="url(#goldInnerGrad)"
                  stroke="#C9A84C"
                  strokeWidth="0.8"
                  strokeOpacity="0.25"
                />
              </svg>
            </div>
          ))}

          {/* Inner Glowing Vertices */}
          {innerVertices.map((v, i) => (
            <div
              key={`inner-vert-${i}`}
              className="absolute rounded-full pointer-events-none"
              style={{
                width: '3.5px',
                height: '3.5px',
                background: '#DFBE64',
                boxShadow: '0 0 6px 2px rgba(201, 168, 76, 0.6)',
                left: 'calc(50% - 1.75px)',
                top: 'calc(50% - 1.75px)',
                transform: `translateX(${v.x}px) translateY(${v.y}px) translateZ(${v.z}px)`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
