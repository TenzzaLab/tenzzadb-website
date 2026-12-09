/* A procedurally drawn GPU package. All distances are in the board's local plane. */
(() => {
  const paint = (canvas) => {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 3);
    const width = Math.round(bounds.width * ratio);
    const height = Math.round(bounds.height * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const scale = Math.min(width / 600, height / 365);
    const dx = (width - 600 * scale) / 2;
    const dy = (height - 365 * scale) / 2;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.setTransform(scale, 0, 0, scale, dx, dy);

    const ax = 0.995, ay = 0.432, bx = -0.81, by = 0.552;
    const cx = 303, cy = 205;
    const point = (x, y, z) => [cx + ax * x + bx * y, cy + ay * x + by * y - z];
    const gradient = (x1, y1, x2, y2, stops) => {
      const g = ctx.createLinearGradient(x1, y1, x2, y2);
      stops.forEach(([offset, color]) => g.addColorStop(offset, color));
      return g;
    };
    const polygon = (vertices, fill, stroke, lineWidth = 1) => {
      ctx.beginPath();
      vertices.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.lineWidth = lineWidth; ctx.strokeStyle = stroke; ctx.stroke(); }
    };
    const line = (vertices, color, thickness) => {
      ctx.beginPath();
      vertices.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.strokeStyle = color;
      ctx.lineWidth = thickness;
      ctx.stroke();
    };
    const dot = (x, y, r, color) => {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
    };
    const rect = (x, y, w, h, cut = 1.5) => [
      [x + cut,y], [x + w - cut,y], [x + w,y + cut], [x + w,y + h - cut],
      [x + w - cut,y + h], [x + cut,y + h], [x,y + h - cut], [x,y + cut]
    ];
    const plane = (z, draw) => {
      ctx.save();
      ctx.transform(ax, ay, bx, by, cx, cy - z);
      draw();
      ctx.restore();
    };
    const slab = (outline, floor, roof, face, edges, rim) => {
      for (let i = 0; i < outline.length; i++) {
        const a = outline[i], b = outline[(i + 1) % outline.length];
        const topA = point(...a, roof), topB = point(...b, roof);
        // Winding is clockwise in screen space. Only the viewer-facing walls are visible.
        if (topB[0] >= topA[0]) continue;
        const shade = Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0]) ? edges[0] : edges[1];
        polygon([topA,topB,point(...b,floor),point(...a,floor)], shade);
      }
      polygon(outline.map(([x,y]) => point(x,y,roof)), face, rim, 0.7);
    };
    let seed = 419;
    const rand = () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    // The backdrop is transparent at the boundary so the object can sit inside the hero.
    ctx.save();
    ctx.translate(298,184); ctx.scale(1,0.72);
    const light = ctx.createRadialGradient(0,0,20,0,0,248);
    light.addColorStop(0,'rgba(35,104,83,0.42)');
    light.addColorStop(0.65,'rgba(21,74,61,0.17)');
    light.addColorStop(1,'rgba(12,43,36,0)');
    ctx.fillStyle = light;
    ctx.fillRect(-248,-248,496,496);
    ctx.restore();
    ctx.save();
    ctx.translate(302,238); ctx.scale(1,0.38);
    const shadow = ctx.createRadialGradient(0,0,34,0,0,220);
    shadow.addColorStop(0,'rgba(0,7,6,0.95)');
    shadow.addColorStop(0.55,'rgba(0,7,6,0.78)');
    shadow.addColorStop(1,'rgba(0,7,6,0)');
    ctx.fillStyle = shadow; ctx.fillRect(-225,-225,450,450);
    ctx.restore();

    const pcb = rect(-152,-119,304,238,9);
    // Laminate layers remain visible at the near edges.
    slab(pcb,0,5,'#123a31',['#132e2a','#0b231e'],'#326052');
    slab(pcb,5,6.2,'#454b37',['#4e5942','#363f30']);
    slab(pcb,6.2,9,'#173c32',['#153a33','#102b25']);
    slab(pcb,9,10,'#4a7058',['#547866','#314e3c']);
    slab(pcb,10,13,gradient(180,75,390,310,[[0,'#284c41'],[0.32,'#1b3c32'],[0.7,'#17362f'],[1,'#254b3c']]),['#25463a','#19362d'],'#679080');
    plane(13, () => {
      polygon(rect(-148.5,-115.5,297,231,8),null,'#769583',0.75);
      polygon(rect(-145.7,-112.7,291.4,225.4,7),null,'#3d6353',0.55);
      // Fine surface grain and copper fan-outs, one family along each edge.
      for (let i = 0; i < 4300; i++) {
        const x = rand()*282 - 141, y = rand()*217 - 108.5;
        ctx.fillStyle = i % 4 ? 'rgba(206,227,192,0.047)' : 'rgba(1,18,13,0.24)';
        ctx.fillRect(x,y,rand()*0.8+0.25,rand()*0.6+0.2);
      }
      const fan = (axis, sign, groups, edge) => {
        const swap = (d,t) => axis === 'x' ? [sign*d,t] : [t,sign*d];
        const spread = axis === 'x' ? 19.5 : 22.2;
        const start = axis === 'x' ? 68 : 52;
        for (let j = 0; j < groups; j++) {
          const center = (j-(groups-1)/2)*spread;
          const lean = (j % 2 ? -1 : 1) * (4.5 + rand()*4);
          const end = edge - Math.floor(rand()*7);
          const bend = edge - 26 - rand()*7;
          for (let k = 0; k < 6; k++) {
            const t = center+(k-2.5)*1.7;
            const offset = k*0.57;
            const path = [swap(start,t*0.75),swap(start+12,t*0.75),
              swap(start+12+Math.abs(t)*0.25,t),swap(bend+offset,t),
              swap(bend+offset+Math.abs(lean),t+lean),swap(end-(k%3)*1.8,t+lean)];
            const colors = ['#71927d','#477364','#62816b','#415f4f','#859677','#48715f'];
            const mintEdge = (axis === 'x' && sign === -1 && j === 5 && k < 2) ||
              (axis === 'y' && sign === 1 && j === 7 && k === 2);
            line(path,mintEdge ? '#76c4a9' : colors[(j+k)%colors.length],mintEdge ? 0.92 : 0.62);
            const [x,y] = path[path.length-1];
            dot(x,y,0.88,'#91a086'); dot(x,y,0.44,'#203b30');
          }
        }
      };
      fan('x',1,10,138); fan('x',-1,10,138);
      fan('y',1,11,105); fan('y',-1,11,105);
      // Small plated-through fields and edge contacts.
      for (const sign of [-1,1]) {
        for (let i = -47; i <= 47; i++) {
          const x = i*2.72;
          ctx.fillStyle = i%6 ? '#9eac83' : '#d0bc8b';
          ctx.fillRect(x,sign*110.5,1.2,2.7);
        }
        for (let i = -35; i <= 35; i++) {
          ctx.fillStyle = i%7 ? '#728c71' : '#b9b38b';
          ctx.fillRect(sign*143,i*2.78,2.4,1.18);
        }
      }
      for (const x of [-136,136]) for (const y of [-104,104]) {
        dot(x,y,4.1,'#b3a77c'); dot(x,y,3.24,'#687864');
        dot(x,y,2.55,'#0a2019'); dot(x-0.52,y-0.4,1.42,'#051210');
      }
      for (let q = 0; q < 4; q++) {
        const xx = q%2 ? 109 : -127, yy = q>1 ? 81 : -94;
        for (let c = 0; c < 8; c++) for (let r = 0; r < 5; r++) {
          const x=xx+c*2.1, y=yy+r*2.25;
          dot(x,y,0.62,'#a4a789');
        }
      }
    });

    // Surface-mount passives with plated ends around the substrate.
    const smd = (x,y,length,vertical) => {
      ctx.save(); ctx.translate(x,y);
      if (vertical) ctx.rotate(Math.PI/2);
      ctx.fillStyle = '#0a1c17'; ctx.fillRect(-0.5,-0.1,length+1.5,3.9);
      ctx.fillStyle = '#9b9e87'; ctx.fillRect(0,-1.1,length,3.4);
      ctx.fillStyle = '#d0c5a7'; ctx.fillRect(0,-1.1,length,0.6);
      ctx.fillStyle = rand()>0.56 ? '#4d5547' : '#676455'; ctx.fillRect(1,-1.35,length-2,2.9);
      ctx.fillStyle = 'rgba(222,219,190,0.27)'; ctx.fillRect(1.4,-1.28,length-2.8,0.45);
      ctx.restore();
    };
    plane(13.5, () => {
      for (const sign of [-1,1]) {
        for (let i=0;i<16;i++) {
          const x=-105+i*13.4;
          const y=sign*(86+(i%3)*3.4);
          smd(x,y,5.6,false);
          if (i%4 !== 2) smd(x+1.5,y+sign*4.6,4.4,false);
        }
        for (let i=0;i<11;i++) {
          const y=-74+i*14;
          const x=sign*(115+(i%3)*3);
          smd(x,y,5.8,true);
          if (i%3 !== 2) smd(x+sign*4.4,y+1,4.5,true);
        }
      }
    });

    // Interposer, its contacts, and the exposed edge of the heat spreader.
    const carrier = rect(-97,-72,194,144,4);
    slab(carrier,14,17,'#29382c',['#242b24','#15201a'],'#7c8770');
    slab(carrier,17,19,'#788670',['#a4966c','#65705e']);
    slab(carrier,19,23,gradient(245,128,391,252,[[0,'#67765b'],[0.38,'#354836'],[1,'#4f6147']]),['#374a36','#243927'],'#a3b49a');
    plane(23, () => {
      polygon(rect(-94,-69,188,138,3),null,'#aea187',0.6);
      line([[-94,12],[-94,60],[-90,64],[-61,64]],'#73c7a6',0.9);
      for (const s of [-1,1]) {
        for (let k=0;k<57;k++) {
          ctx.fillStyle = k%4 ? '#a0a58a' : '#dfc69b';
          ctx.fillRect(-86+k*3,s*65.4,1.15,2.6);
        }
        for (let k=0;k<38;k++) {
          ctx.fillStyle = '#adb394';
          ctx.fillRect(s*90.8,-58+k*3.08,2.7,1.0);
        }
      }
      for (let k=0;k<100;k++) {
        const x=rand()*175-87.5, y=rand()*115-57.5;
        line([[x,y],[x+3,y],[x+5.2,y+2.2]],'#7e8a6e',0.54);
      }
    });
    const memory = (x,y) => {
      const outline = rect(x,y,28,44,1.1);
      slab(outline,23.4,27.8,'#35443c',['#303a34','#1c2b23'],'#98a296');
      slab(outline,27.8,29.8,gradient(220,138,393,236,[[0,'#606c60'],[0.49,'#45574c'],[1,'#809081']]),['#5e695a','#374438'],'#b8b8a0');
      plane(29.9, () => {
        polygon(rect(x+1.3,y+1.1,25.4,41.8,0.7),null,'#929a87',0.56);
        for (let col=0;col<3;col++) for (let row=0;row<8;row++) {
          const xx=x+3.2+col*7.55, yy=y+3.4+row*4.65;
          ctx.fillStyle = row%3 ? 'rgba(17,36,27,.22)' : 'rgba(198,204,178,.19)';
          ctx.fillRect(xx,yy,6.5,3.55);
          line([[xx+0.6,yy+1],[xx+5.7,yy+1]],'rgba(224,226,200,.35)',0.4);
        }
        dot(x+2.4,y+40.5,0.7,'#b1c6b5');
      });
    };
    const die = () => {
      const skirt = rect(-47,-54,94,108,2.4);
      slab(skirt,23,28,'#323b36',['#111e19','#2f3830'],'#485c4e');
      slab(skirt,28,31,'#9ca899',['#778577','#4a594d'],'#b9c5b4');
      const lid = rect(-44.8,-52,89.6,104,2.2);
      const metal = gradient(235,125,331,228,[
        [0,'#6d857d'],[0.23,'#a8bbb0'],[0.42,'#cdd8c9'],[0.54,'#a6b8ae'],
        [0.74,'#728d82'],[1,'#435e55']]);
      slab(lid,31,35.5,metal,['#a4b1a2','#667c6f'],'#d0dfce');
      plane(35.5, () => {
        // Brushed nickel and a soft etched manufacturer's mark.
        ctx.save();
        polygon(lid); ctx.clip();
        for (let i=0;i<1450;i++) {
          const x=rand()*92-46, y=rand()*108-54;
          ctx.fillStyle = i%3 ? 'rgba(242,247,220,.11)' : 'rgba(36,59,47,.12)';
          ctx.fillRect(x,y,rand()*13+1,rand()*0.30+0.10);
        }
        polygon(rect(-42.8,-50,85.6,100,1.8),null,'rgba(241,245,223,.5)',0.48);
        polygon([[-39,-45],[-34.7,-45],[-39,-40.7]],'#5b7366');
        ctx.font = '600 10px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(233,244,222,.53)';
        ctx.fillText('T E N Z Z A',0,1.9);
        ctx.fillStyle = '#4b6256';
        ctx.fillText('T E N Z Z A',0,1.3);
        const engrave = [[-19,6],[19,6]];
        line(engrave,'rgba(80,108,93,.50)',0.6);
        ctx.restore();
      });
    };
    const parts = [];
    for (const x of [-80,52]) for (const y of [-49,5]) {
      parts.push({depth: ay*(x+14)+by*(y+22),draw: () => memory(x,y)});
    }
    parts.push({depth:0,draw:die});
    parts.sort((a,b) => a.depth-b.depth).forEach(p => p.draw());

    // Small specular glints along the front solder mask edge.
    const edgeGlow = gradient(90,265,400,283,[[0,'rgba(101,237,195,0)'],[0.43,'rgba(101,237,195,.68)'],[1,'rgba(101,237,195,0)']]);
    line([point(-143,119,13.2),point(143,119,13.2)],edgeGlow,1.05);
  };

  function mount() {
    const canvas = document.getElementById('gpu-art');
    if (!canvas) return;
    paint(canvas);
    if (typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(() => paint(canvas));
      observer.observe(canvas);
    } else {
      window.addEventListener('resize',() => paint(canvas));
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',mount,{once:true});
  else mount();
})();
