
"use client";

const snowflakes = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  left: `${(i * 37 + 11) % 100}%`,
  delay: `${-((i * 7) % 18)}s`,
  duration: `${12 + ((i * 5) % 12)}s`,
  size: `${10 + ((i * 3) % 13)}px`,
  opacity: 0.35 + ((i * 7) % 6) / 10,
}));

export default function ChristmasDecorations() {
  return (
    <div
      aria-hidden="true"
      className="christmas-overlay pointer-events-none fixed inset-0 z-[60] overflow-hidden"
    >
      {/* Falling Snow */}
      {snowflakes.map((flake) => (
        <span
          key={flake.id}
          className="christmas-snowflake"
          style={{
            left: flake.left,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
            fontSize: flake.size,
            opacity: flake.opacity,
          }}
        >
          ❄
        </span>
      ))}

      {/* Illuminated Christmas Tree */}
      <div className="christmas-tree">
        <div className="tree-star">★</div>

        <div className="tree-layer layer-one" />
        <div className="tree-layer layer-two" />
        <div className="tree-layer layer-three" />

        {/* Decorative Lights */}
        <div className="tree-lights">
          {Array.from({ length: 18 }, (_, i) => (
            <span
              key={i}
              className={`tree-light light-${i % 6}`}
              style={{
                left: `${15 + ((i * 17) % 70)}%`,
                top: `${12 + ((i * 13) % 72)}%`,
                animationDelay: `${(i % 6) * 0.2}s`,
              }}
            />
          ))}
        </div>

        {/* Christmas Ornaments */}
        <div className="tree-ornaments">
          <span className="ornament ornament-one" />
          <span className="ornament ornament-two" />
          <span className="ornament ornament-three" />
          <span className="ornament ornament-four" />
        </div>

        <div className="tree-trunk" />
        <div className="tree-glow" />
      </div>

      <style jsx>{`
        .christmas-overlay {
          contain: layout paint;
        }

        /* SNOWFALL */
        .christmas-snowflake {
          position: absolute;
          top: -30px;
          color: #b9dff5;
          text-shadow: 0 0 8px rgba(255, 255, 255, 0.9);
          animation: snowfall linear infinite;
          will-change: transform;
        }

        @keyframes snowfall {
          0% {
            transform: translate3d(0, -5vh, 0) rotate(0deg);
          }

          100% {
            transform: translate3d(35px, 110vh, 0) rotate(360deg);
          }
        }

        /* CHRISTMAS TREE */
        .christmas-tree {
          position: fixed;
          bottom: 12px;
          right: 18px;
          width: 110px;
          height: 155px;
          z-index: 70;
          pointer-events: none;
        }

        .tree-star {
          position: absolute;
          top: -5px;
          left: 43px;
          z-index: 5;
          color: #ffd34e;
          font-size: 27px;
          text-shadow:
            0 0 8px #ffd34e,
            0 0 20px #ffae00;
          animation: starGlow 1.5s ease-in-out infinite alternate;
        }

        /* TREE BRANCHES */
        .tree-layer {
          position: absolute;
          left: 50%;
          transform: translateX(-50%);
          width: 0;
          height: 0;
          border-left: solid transparent;
          border-right: solid transparent;
          border-bottom: solid #176b42;
          filter: drop-shadow(0 0 5px rgba(20, 120, 65, 0.35));
        }

        .layer-one {
          top: 20px;
          border-left-width: 25px;
          border-right-width: 25px;
          border-bottom-width: 48px;
        }

        .layer-two {
          top: 48px;
          border-left-width: 38px;
          border-right-width: 38px;
          border-bottom-width: 58px;
        }

        .layer-three {
          top: 78px;
          border-left-width: 51px;
          border-right-width: 51px;
          border-bottom-width: 62px;
        }

        /* LIGHTS */
        .tree-lights {
          position: absolute;
          inset: 28px 12px 20px;
          z-index: 4;
        }

        .tree-light {
          position: absolute;
          width: 7px;
          height: 7px;
          border-radius: 50%;
          animation: lightTwinkle 1.2s ease-in-out infinite alternate;
        }

        .light-0 {
          background: #ffdb54;
          box-shadow: 0 0 9px #ffdb54;
        }

        .light-1 {
          background: #ff5b5b;
          box-shadow: 0 0 9px #ff5b5b;
        }

        .light-2 {
          background: #64d8ff;
          box-shadow: 0 0 9px #64d8ff;
        }

        .light-3 {
          background: #ffe45c;
          box-shadow: 0 0 9px #ffe45c;
        }

        .light-4 {
          background: #ff6db5;
          box-shadow: 0 0 9px #ff6db5;
        }

        .light-5 {
          background: #75ff91;
          box-shadow: 0 0 9px #75ff91;
        }

        /* ORNAMENTS */
        .tree-ornaments {
          position: absolute;
          inset: 25px 10px 20px;
          z-index: 3;
        }

        .ornament {
          position: absolute;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          box-shadow: 0 0 7px currentColor;
        }

        .ornament-one {
          top: 30%;
          left: 43%;
          background: #e9b94f;
        }

        .ornament-two {
          top: 56%;
          left: 24%;
          background: #e85b55;
        }

        .ornament-three {
          top: 65%;
          left: 70%;
          background: #e9b94f;
        }

        .ornament-four {
          top: 82%;
          left: 47%;
          background: #e85b55;
        }

        /* TREE TRUNK */
        .tree-trunk {
          position: absolute;
          top: 135px;
          left: 48px;
          width: 14px;
          height: 20px;
          background: #79502f;
        }

        /* GLOW UNDER TREE */
        .tree-glow {
          position: absolute;
          bottom: -5px;
          left: 10px;
          width: 90px;
          height: 20px;
          background: rgba(255, 205, 80, 0.3);
          filter: blur(12px);
        }

        /* ANIMATIONS */
        @keyframes lightTwinkle {
          from {
            opacity: 0.4;
            transform: scale(0.75);
          }

          to {
            opacity: 1;
            transform: scale(1.3);
          }
        }

        @keyframes starGlow {
          from {
            opacity: 0.65;
            transform: scale(0.9);
          }

          to {
            opacity: 1;
            transform: scale(1.2);
          }
        }

        /* MOBILE */
        @media (max-width: 640px) {
          .christmas-tree {
            transform: scale(0.75);
            transform-origin: bottom right;
            right: 8px;
            bottom: 8px;
          }
        }

        /* ACCESSIBILITY */
        @media (prefers-reduced-motion: reduce) {
          .christmas-snowflake,
          .tree-light,
          .tree-star {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
