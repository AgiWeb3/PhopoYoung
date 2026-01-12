
import React, { useState, useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { Language, translations } from '../translations';
import { FamilyMember } from '../types';

interface ShareModalProps {
  url: string;
  members: FamilyMember[];
  onClose: () => void;
  lang: Language;
}

const ShareModal: React.FC<ShareModalProps> = ({ url, members, onClose, lang }) => {
  const t = translations[lang];
  const [copied, setCopied] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleCopy = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || members.length === 0) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    // Prepare Data
    const nodes = members.map(m => ({ ...m, x: width/2 + (Math.random() - 0.5) * 50, y: height/2 + (Math.random() - 0.5) * 50 }));
    const nodeMap = new Map(nodes.map(n => [n.id, n]));
    const links: any[] = [];
    const addedLinks = new Set<string>();

    const addLink = (source: string, target: string, type: 'parent' | 'spouse') => {
      const key = [source, target].sort().join('-');
      if (addedLinks.has(key)) return;
      if (!nodeMap.has(source) || !nodeMap.has(target)) return;
      addedLinks.add(key);
      links.push({ source, target, type });
    };

    members.forEach(m => {
      if (m.parentId1) addLink(m.id, m.parentId1, 'parent');
      if (m.parentId2) addLink(m.id, m.parentId2, 'parent');
      if (m.spouseId) addLink(m.id, m.spouseId, 'spouse');
    });

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); 

    // Define Gradients and Filters
    const defs = svg.append("defs");
    const filter = defs.append("filter")
      .attr("id", "star-glow")
      .attr("filterUnits", "userSpaceOnUse");
    filter.append("feGaussianBlur")
      .attr("stdDeviation", "4")
      .attr("result", "coloredBlur");
    filter.append("feMerge")
      .selectAll("feMergeNode")
      .data(["coloredBlur", "SourceGraphic"])
      .enter().append("feMergeNode")
      .attr("in", d => d);

    // Create a group for zoom/pan
    const g = svg.append("g").attr("class", "universe-group");

    // Setup Zoom Behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4]) // Allow zooming out and in
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
      });
    
    // Apply zoom to SVG
    svg.call(zoom)
       .call(zoom.transform, d3.zoomIdentity.translate(width / 2, height / 2).scale(0.8).translate(-width/2, -height/2)); // Initial centering

    // Simulation Setup
    // Adjusted forces for a more "spread out" and "floating" look
    const simulation = d3.forceSimulation(nodes as any)
      .force("link", d3.forceLink(links).id((d: any) => d.id).distance(d => (d as any).type === 'spouse' ? 100 : 180)) // Longer links
      .force("charge", d3.forceManyBody().strength(-800)) // Stronger repulsion to spread nodes
      .force("center", d3.forceCenter(width / 2, height / 2).strength(0.05)) // Weak centering to allow drift
      .force("collide", d3.forceCollide(50)) // Prevent overlap
      .alphaTarget(0.02) // Keep simulation "warm" for floating effect
      .velocityDecay(0.5); // Low friction for space drift feel

    // Draw Links
    const link = g.append("g")
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke", d => d.type === 'spouse' ? "rgba(255, 215, 0, 0.3)" : "rgba(255, 255, 255, 0.15)")
      .attr("stroke-width", d => d.type === 'spouse' ? 1.5 : 1);

    // Draw Nodes
    const nodeGroup = g.append("g")
      .selectAll("g")
      .data(nodes)
      .join("g")
      .attr("class", "cursor-pointer")
      .call(d3.drag<any, any>()
        .on("start", (event, d) => {
          if (!event.active) simulation.alphaTarget(0.3).restart();
          d.fx = d.x;
          d.fy = d.y;
        })
        .on("drag", (event, d) => {
          d.fx = event.x;
          d.fy = event.y;
        })
        .on("end", (event, d) => {
          if (!event.active) simulation.alphaTarget(0.02); // Return to float mode
          d.fx = null;
          d.fy = null;
        })
      );

    // Node Circle (Planet/Star)
    nodeGroup.append("circle")
      .attr("r", d => d.gender === 'male' ? 8 : 8) // Larger nodes
      .attr("fill", d => d.gender === 'male' ? "#3b82f6" : "#ec4899")
      .attr("filter", "url(#star-glow)")
      .attr("opacity", 0.9);
    
    // Outer Ring (Orbit)
    nodeGroup.append("circle")
        .attr("r", 14)
        .attr("fill", "transparent")
        .attr("stroke", d => d.gender === 'male' ? "rgba(59, 130, 246, 0.3)" : "rgba(236, 72, 153, 0.3)")
        .attr("stroke-width", 1.5)
        .attr("stroke-dasharray", "4,3")
        .attr("class", "animate-[spin_10s_linear_infinite]"); // CSS spin for local orbit effect

    // Text Label (Name)
    nodeGroup.append("text")
      .text(d => d.name)
      .attr("x", 18)
      .attr("y", 5)
      .attr("fill", "white")
      .attr("font-size", "14px") // Larger text
      .attr("font-family", "Outfit, sans-serif")
      .attr("font-weight", "bold")
      .style("text-shadow", "0 2px 4px rgba(0,0,0,0.8)")
      .style("pointer-events", "none");

    // Simulation Tick
    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      nodeGroup
        .attr("transform", (d: any) => `translate(${d.x},${d.y})`);
    });

    return () => {
      simulation.stop();
    };
  }, [members]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center backdrop-blur-3xl bg-[#020617] animate-in fade-in duration-500">
      <button 
        onClick={onClose} 
        className="absolute top-6 right-6 z-50 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-all border border-white/10 shadow-lg"
      >
        <i className="fas fa-times text-xl"></i>
      </button>

      <div className="relative w-full h-full flex flex-col">
        {/* Header */}
        <div className="absolute top-0 left-0 w-full p-8 z-40 flex flex-col items-center pointer-events-none">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-300 text-[10px] font-black uppercase tracking-[0.3em] mb-4 shadow-[0_0_20px_rgba(59,130,246,0.3)]">
            <i className="fas fa-meteor"></i>
            {lang === 'zh' ? '家族宇宙图' : lang === 'ja' ? '家族の宇宙' : 'Family Universe Map'}
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white via-blue-200 to-transparent font-outfit tracking-tighter drop-shadow-sm">
             {lang === 'zh' ? '时空星图' : lang === 'ja' ? '時空マップ' : 'Space-Time Constellation'}
          </h2>
          <p className="text-white/40 text-xs mt-2 font-mono uppercase tracking-widest animate-pulse">
             {lang === 'zh' ? '拖拽移动 · 滚轮缩放' : 'Drag to Pan · Scroll to Zoom'}
          </p>
        </div>

        {/* Universe Canvas */}
        <div ref={containerRef} className="flex-1 w-full h-full relative overflow-hidden bg-[radial-gradient(circle_at_center,#0f172a_0%,#020617_100%)] cursor-move">
            {/* Background Stars (CSS) */}
            <div className="absolute inset-0 opacity-40 pointer-events-none" style={{ backgroundImage: 'radial-gradient(white 1.5px, transparent 1.5px)', backgroundSize: '70px 70px' }}></div>
            <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(rgba(96,165,250,0.8) 2px, transparent 2px)', backgroundSize: '150px 150px' }}></div>
            
            {/* D3 Graph Layer */}
            <svg ref={svgRef} className="w-full h-full absolute inset-0"></svg>
            
            {/* Overlay Gradient at bottom */}
            <div className="absolute bottom-0 left-0 w-full h-64 bg-gradient-to-t from-[#020617] to-transparent pointer-events-none"></div>
        </div>

        {/* Footer / Share Controls */}
        <div className="absolute bottom-12 left-0 w-full px-4 flex justify-center z-50">
           <div className="w-full max-w-lg bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl ring-1 ring-white/10 transform transition-all hover:scale-105">
              <div className="flex items-center justify-between mb-4">
                 <span className="text-white font-bold text-sm">{t.shareTitle}</span>
                 <span className="text-xs text-white/40">{lang === 'zh' ? '链接有效期：永久' : 'Link never expires'}</span>
              </div>
              
              <div className="flex gap-3">
                <div className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 flex items-center gap-3 group">
                  <i className="fas fa-link text-white/30 text-xs group-hover:text-blue-400 transition-colors"></i>
                  <input 
                    type="text" 
                    readOnly 
                    value={url}
                    className="flex-1 bg-transparent border-none text-xs text-blue-200/80 focus:outline-none font-mono"
                  />
                </div>
                <button 
                  onClick={handleCopy}
                  className={`px-6 py-3 rounded-xl font-bold text-sm transition-all flex items-center gap-2 shadow-lg ${copied ? 'bg-emerald-500 text-white scale-95' : 'bg-blue-600 text-white hover:bg-blue-500 hover:shadow-blue-500/30'}`}
                >
                  {copied ? <i className="fas fa-check"></i> : <i className="fas fa-copy"></i>}
                  {copied ? t.linkCopied : t.copyLink}
                </button>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
