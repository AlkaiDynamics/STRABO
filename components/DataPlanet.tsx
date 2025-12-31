import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { STRABOAsset, Coordinates } from '../types';

interface DataPlanetProps {
  assets: STRABOAsset[];
  selectedAssetId?: string;
  onSelect: (asset: STRABOAsset) => void;
  currentView: Coordinates;
}

export const DataPlanet: React.FC<DataPlanetProps> = ({ assets, selectedAssetId, onSelect, currentView }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 800;
    const height = 800;
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const projection = d3.geoOrthographic()
      .scale(320)
      .translate([width / 2, height / 2])
      .rotate([-currentView.phi * (180 / Math.PI), -currentView.theta * (180 / Math.PI)]);

    const path = d3.geoPath().projection(projection);

    // Atmosphere glow
    const defs = svg.append("defs");
    const filter = defs.append("filter").attr("id", "glow");
    filter.append("feGaussianBlur").attr("stdDeviation", "4").attr("result", "blur");
    const feMerge = filter.append("feMerge");
    feMerge.append("feMergeNode").attr("in", "blur");
    feMerge.append("feMergeNode").attr("in", "SourceGraphic");

    // Grid lines (Graticule)
    svg.append("path")
      .datum(d3.geoGraticule()())
      .attr("d", path as any)
      .attr("fill", "none")
      .attr("stroke", "rgba(59, 130, 246, 0.1)")
      .attr("stroke-width", 0.5);

    // Sphere Body
    svg.append("path")
      .datum({ type: "Sphere" })
      .attr("d", path as any)
      .attr("fill", "url(#planetGradient)")
      .attr("stroke", "rgba(59, 130, 246, 0.3)")
      .attr("stroke-width", 2);

    const radialGrad = defs.append("radialGradient")
      .attr("id", "planetGradient")
      .attr("cx", "40%").attr("cy", "40%");
    radialGrad.append("stop").attr("offset", "0%").attr("stop-color", "#0f172a");
    radialGrad.append("stop").attr("offset", "100%").attr("stop-color", "#020617");

    // Lineage Arcs
    assets.forEach(asset => {
      if (asset.lineage?.input_assets) {
        asset.lineage.input_assets.forEach(parentId => {
          const parent = assets.find(a => a.id === parentId);
          if (parent) {
            const start: [number, number] = [(parent.coordinates.phi * 180 / Math.PI) - 180, (parent.coordinates.theta * 180 / Math.PI) - 90];
            const end: [number, number] = [(asset.coordinates.phi * 180 / Math.PI) - 180, (asset.coordinates.theta * 180 / Math.PI) - 90];
            
            const line = { type: "LineString", coordinates: [start, end] };
            
            // Check if visible
            if (d3.geoDistance(projection.invert!([width/2, height/2]), start) < Math.PI/2 ||
                d3.geoDistance(projection.invert!([width/2, height/2]), end) < Math.PI/2) {
                svg.append("path")
                  .datum(line)
                  .attr("d", path as any)
                  .attr("fill", "none")
                  .attr("stroke", "rgba(59, 130, 246, 0.4)")
                  .attr("stroke-width", 1)
                  .attr("stroke-dasharray", "4,4")
                  .style("opacity", 0.6);
            }
          }
        });
      }
    });

    // Asset Nodes
    assets.forEach(asset => {
      const lon = (asset.coordinates.phi * 180 / Math.PI) - 180;
      const lat = (asset.coordinates.theta * 180 / Math.PI) - 90;
      const coords: [number, number] = [lon, lat];
      
      const projected = projection(coords);
      const isVisible = d3.geoDistance(projection.invert!([width/2, height/2]), coords) < Math.PI / 2;

      if (isVisible && projected) {
        const isSelected = asset.id === selectedAssetId;
        const g = svg.append("g")
          .attr("class", "cursor-pointer group")
          .on("click", () => onSelect(asset));

        // Interaction ring
        if (isSelected) {
            g.append("circle")
                .attr("cx", projected[0])
                .attr("cy", projected[1])
                .attr("r", 14)
                .attr("fill", "none")
                .attr("stroke", "#fbbf24")
                .attr("stroke-width", 1)
                .attr("class", "animate-pulse");
        }

        // Core Point
        g.append("circle")
          .attr("cx", projected[0])
          .attr("cy", projected[1])
          .attr("r", isSelected ? 6 : 4)
          .attr("fill", isSelected ? "#fbbf24" : (asset.kind === 'TENSOR' ? '#3b82f6' : '#60a5fa'))
          .attr("stroke", isSelected ? "#f59e0b" : "rgba(59, 130, 246, 0.5)")
          .attr("stroke-width", isSelected ? 2 : 1)
          .attr("filter", "url(#glow)")
          .attr("class", `asset-node-hover ${isSelected ? 'asset-node-selected' : 'asset-node-idle'}`)
          .style("transition", "all 0.3s ease");

        // Tooltip label
        g.append("text")
          .attr("x", projected[0] + 12)
          .attr("y", projected[1] + 4)
          .text(asset.metadata.name)
          .attr("fill", isSelected ? "#fbbf24" : "white")
          .attr("font-size", "10px")
          .attr("class", isSelected ? "opacity-100 font-bold" : "opacity-0 group-hover:opacity-100 transition-opacity duration-300")
          .style("pointer-events", "none")
          .style("text-shadow", "0 0 4px rgba(0,0,0,0.8)");
      }
    });

  }, [assets, selectedAssetId, currentView]);

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <svg ref={svgRef} viewBox="0 0 800 800" className="w-full h-full max-w-4xl" />
    </div>
  );
};