import { useRef, useCallback, useState, useEffect } from "react";
import ForceGraph2D from "react-force-graph-2d";
import type { ForceGraphData } from "../../hooks/useGraphData";

interface Props {
  data: ForceGraphData;
}

export default function GraphCanvas({ data }: Props) {
  const fgRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 500 });

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      setDimensions({ width: Math.floor(width), height: Math.floor(height) });
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const paintNode = useCallback(
    (node: any, ctx: CanvasRenderingContext2D) => {
      const size = node.type === "culture" ? 6 : 8;
      const color = node.type === "culture" ? "#c9a94e" : "#b8860b";

      ctx.beginPath();
      if (node.type === "myth") {
        ctx.moveTo(node.x, node.y - size);
        ctx.lineTo(node.x + size, node.y);
        ctx.lineTo(node.x, node.y + size);
        ctx.lineTo(node.x - size, node.y);
      } else {
        ctx.arc(node.x, node.y, size, 0, 2 * Math.PI);
      }
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = "#d4c5a940";
      ctx.lineWidth = 0.5;
      ctx.stroke();

      ctx.font = "4px Cinzel, serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#d4c5a9";
      ctx.fillText(node.name, node.x, node.y + size + 6);
    },
    []
  );

  const nodeLabel = useCallback(
    (node: any) => `${node.type === "culture" ? "Cultura" : "Mito"}: ${node.name}`,
    []
  );

  const linkLabel = useCallback(
    (link: any) => link.summary ? link.summary.slice(0, 150) + "..." : "",
    []
  );

  return (
    <div ref={containerRef} className="w-full h-full">
      <ForceGraph2D
        ref={fgRef}
        graphData={data}
        nodeLabel={nodeLabel}
        nodeCanvasObject={paintNode}
        linkColor={() => "#3d342580"}
        linkLabel={linkLabel}
        linkWidth={1}
        width={dimensions.width}
        height={dimensions.height}
        backgroundColor="#0a0a0a"
        cooldownTicks={100}
      />
    </div>
  );
}
