// Chapter 1: Ray Optics — Runner & Registration
window.registerChapter({
  id: "ray-optics",
  tag: "CHAPTER 1",
  name: "Ray Optics",
  title: "Ray Optics — Interactive Solution Book",
  sub: "Questions 1–363 · Class Notes (L1–L16) + JEE Main PYQs · Tap options to check · Concept Notes & QR",
  desc: "Complete class notes (L1–L16) with typeset questions, handwritten solutions, concept notes, formula sheets, and JEE Main PYQs.",
  pills: ["363 Questions", "22 Topics", "L1–L16"],
  bmKey: "ro_bookmarks_v1",
  maxLec: 16,
  hasOos: false,
  runnerFile: "chapter_ray_optics.js",
  scripts: [
    "data_meta.js", "ro_data_aisol.js",
    "data_concepts_1.js", "data_concepts_2.js",
    "data_egqs_1.js", "data_egqs_2.js", "data_qrs.js",
    "data_slides_1.js", "data_slides_2.js", "data_slides_3.js"
  ],
  formulaHtml: "<div class=\"fm-card\" data-fm-topic=\"Laws of Reflection & Angle of Deviation\"><h4>1. Laws of Reflection & Angle of Deviation</h4>&ang;i = &ang;r &middot; &delta; = 180&deg; &minus; 2i (single reflection)<br>Two mirrors at angle &theta;: &delta;<sub>net</sub> = 360&deg; &minus; 2&theta; (2 reflections)<br>Mirror rotated by &theta; &rarr; reflected ray rotates by 2&theta;</div>\n        <div class=\"fm-card\" data-fm-topic=\"Vector Form of Reflection\"><h4>2. Vector Form of Reflection</h4>b&#770; = a&#770; &minus; 2(a&#770; &middot; n&#770;) n&#770;<br>a&#770; = incident, b&#770; = reflected, n&#770; = outward normal<br>Parallel component unchanged; normal component reverses</div>\n        <div class=\"fm-card\" data-fm-topic=\"Plane Mirrors (Images, Shifting & Parallel)\"><h4>3. Plane Mirrors (Images, Shifting & Parallel)</h4>Image distance = Object distance &middot; m = +1 (virtual, erect)<br>Mirror moved by x &rarr; image moves by 2x<br>360&deg;/&theta; = n: even &rarr; n&minus;1 images; odd sym &rarr; n&minus;1, asym &rarr; n</div>\n        <div class=\"fm-card\" data-fm-topic=\"Spherical Mirror Basics & Paraxial Rays\"><h4>4. Spherical Mirror Basics & Paraxial Rays</h4>f = R/2 (paraxial rays only)<br>Non-paraxial: d<sub>margin</sub> = R &minus; R/(2 cos&theta;)<br>Sign: light direction = +ve; concave f &lt; 0, convex f &gt; 0</div>\n        <div class=\"fm-card\" data-fm-topic=\"Mirror Formula & Transverse Magnification\"><h4>5. Mirror Formula & Transverse Magnification</h4>1/v + 1/u = 1/f<br>m = h<sub>i</sub>/h<sub>o</sub> = &minus;v/u = f/(f &minus; u) = (f &minus; v)/f<br>Real image: inverted (m &lt; 0) &middot; Virtual: erect (m &gt; 0)</div>\n        <div class=\"fm-card\" data-fm-topic=\"Longitudinal Magnification & Rod on Axis\"><h4>6. Longitudinal Magnification & Rod on Axis</h4>Small object: m<sub>L</sub> = dv/du = &minus;(v/u)&sup2; = &minus;m&sup2;<br>Finite rod (ends u<sub>1</sub>, u<sub>2</sub>): L<sub>i</sub> = |v<sub>2</sub> &minus; v<sub>1</sub>|<br>Always inverted along axis for both mirrors</div>\n        <div class=\"fm-card\" data-fm-topic=\"Image Velocity & Acceleration in Mirrors\"><h4>7. Image Velocity & Acceleration in Mirrors</h4>Along axis: v<sub>i,||</sub> = &minus;m&sup2; v<sub>o,||</sub> (mirror at rest)<br>Perp to axis: v<sub>i,&perp;</sub> = m v<sub>o,&perp;</sub> + h<sub>o</sub>(dm/dt)<br>Moving mirror: v<sub>i,m</sub> = &minus;(v/u)&sup2; v<sub>o,m</sub></div>\n        <div class=\"fm-card\" data-fm-topic=\"Refraction & Snell's Law\"><h4>8. Refraction & Snell's Law</h4>&mu;<sub>1</sub> sin i = &mu;<sub>2</sub> sin r &middot; &mu; = c/v = &lambda;<sub>0</sub>/&lambda; (f constant)<br>Vector: &mu;<sub>1</sub>(a&#770; &times; n&#770;) = &mu;<sub>2</sub>(b&#770; &times; n&#770;)<br>Medium &rarr; denser bends toward normal</div>\n        <div class=\"fm-card\" data-fm-topic=\"Plane Slabs & Lateral Shift\"><h4>9. Plane Slabs & Lateral Shift</h4>Normal shift: &Delta;x = t(1 &minus; 1/&mu;) (along ray direction)<br>Lateral shift: d = t sin(i &minus; r) / cos r<br>Small angle: d &asymp; t &middot; i(1 &minus; 1/&mu;)</div>\n        <div class=\"fm-card\" data-fm-topic=\"Apparent Depth, Layered Liquids & Microscope\"><h4>10. Apparent Depth, Layered Liquids & Microscope</h4>h<sub>app</sub> = h / &mu;<sub>rel</sub> = h(&mu;<sub>obs</sub>/&mu;<sub>obj</sub>)<br>Layered slabs: h<sub>app</sub> = &Sigma; (h<sub>i</sub> / &mu;<sub>i</sub>)<br>Total shift = &Sigma; h<sub>i</sub>(1 &minus; 1/&mu;<sub>i</sub>)</div>\n        <div class=\"fm-card\" data-fm-topic=\"Relative Velocity (Bird\u2013Fish & Moving Media)\"><h4>11. Relative Velocity (Bird\u2013Fish & Moving Media)</h4>Bird sees fish: v<sub>FB</sub> = v<sub>B</sub> + v<sub>F</sub>/&mu;<br>Fish sees bird: v<sub>BF</sub> = v<sub>F</sub> + &mu; v<sub>B</sub><br>(Use sign convention for approaching vs receding)</div>\n        <div class=\"fm-card\" data-fm-topic=\"Total Internal Reflection & Critical Angle\"><h4>12. Total Internal Reflection & Critical Angle</h4>sin &theta;<sub>c</sub> = &mu;<sub>rare</sub> / &mu;<sub>dense</sub> = 1/&mu; (into air)<br>TIR occurs when denser &rarr; rarer &amp; i &gt; &theta;<sub>c</sub><br>Circle of illuminance: R = h tan&theta;<sub>c</sub> = h/&radic;(&mu;&sup2; &minus; 1)</div>\n        <div class=\"fm-card\" data-fm-topic=\"Refraction at Curved Spherical Surfaces\"><h4>13. Refraction at Curved Spherical Surfaces</h4>&mu;<sub>2</sub>/v &minus; &mu;<sub>1</sub>/u = (&mu;<sub>2</sub> &minus; &mu;<sub>1</sub>)/R<br>Lateral mag: m = (&mu;<sub>1</sub>v) / (&mu;<sub>2</sub>u)<br>Power: P = (&mu;<sub>2</sub> &minus; &mu;<sub>1</sub>)/R</div>\n        <div class=\"fm-card\" data-fm-topic=\"Lens Maker's Formula, Power & Liquid Immersion\"><h4>14. Lens Maker's Formula, Power & Liquid Immersion</h4>1/f = (&mu;<sub>L</sub>/&mu;<sub>M</sub> &minus; 1)(1/R<sub>1</sub> &minus; 1/R<sub>2</sub>)<br>Power: P = &mu;<sub>M</sub>/f (D, f in m)<br>If &mu;<sub>L</sub> = &mu;<sub>M</sub> &rarr; f = &infin; &middot; If &mu;<sub>M</sub> &gt; &mu;<sub>L</sub> &rarr; nature flips</div>\n        <div class=\"fm-card\" data-fm-topic=\"Cutting & Silvering of Lenses / Mirrors\"><h4>15. Cutting & Silvering of Lenses / Mirrors</h4>Cut along axis (transverse): each half gets f&prime; = 2f<br>Cut parallel to axis: each piece keeps f&prime; = f (dimmer)<br>Silvered lens: 1/F<sub>eq</sub> = 2/f<sub>L</sub> + 1/f<sub>M</sub> (acts as mirror)</div>\n        <div class=\"fm-card\" data-fm-topic=\"Thin Lens Formula, Image Formation & u\u2013v Graphs\"><h4>16. Thin Lens Formula, Image Formation & u\u2013v Graphs</h4>1/v &minus; 1/u = 1/f &middot; m = v/u = f/(f + u)<br>Newton's: x<sub>1</sub>x<sub>2</sub> = f&sup2; &middot; Min real-obj\u2013img dist = 4f<br>Displacement method: f = (D&sup2; &minus; d&sup2;)/(4D), h<sub>o</sub> = &radic;(h<sub>1</sub>h<sub>2</sub>)</div>\n        <div class=\"fm-card\" data-fm-topic=\"Lens Combinations & Lens\u2013Mirror Systems\"><h4>17. Lens Combinations & Lens\u2013Mirror Systems</h4>In contact: 1/F = &Sigma;(1/f<sub>i</sub>) &middot; P<sub>eq</sub> = &Sigma;P<sub>i</sub><br>Separated by d: 1/F = 1/f<sub>1</sub> + 1/f<sub>2</sub> &minus; d/(f<sub>1</sub>f<sub>2</sub>)<br>Trace sequentially: image of 1st = object for 2nd</div>\n        <div class=\"fm-card\" data-fm-topic=\"Prism (Deviation, Min Deviation & Grazing)\"><h4>18. Prism (Deviation, Min Deviation & Grazing)</h4>A = r<sub>1</sub> + r<sub>2</sub> &middot; &delta; = i + e &minus; A<br>At &delta;<sub>m</sub>: i = e, r<sub>1</sub> = r<sub>2</sub> = A/2, &mu; = sin((A+&delta;<sub>m</sub>)/2)/sin(A/2)<br>No emergence for any i if A &gt; 2&theta;<sub>c</sub></div>\n        <div class=\"fm-card\" data-fm-topic=\"Dispersion, Thin Prisms & Achromatic Combinations\"><h4>19. Dispersion, Thin Prisms & Achromatic Combinations</h4>Thin prism: &delta; = (&mu; &minus; 1)A &middot; &theta; = (&mu;<sub>v</sub> &minus; &mu;<sub>r</sub>)A<br>Dispersive power: &omega; = (&mu;<sub>v</sub> &minus; &mu;<sub>r</sub>)/(&mu;<sub>y</sub> &minus; 1)<br>No net dev: (&mu;<sub>1</sub>&minus;1)A<sub>1</sub> = (&mu;<sub>2</sub>&minus;1)A<sub>2</sub> &middot; Achromatic: &omega;<sub>1</sub>&delta;<sub>1</sub> + &omega;<sub>2</sub>&delta;<sub>2</sub> = 0</div>\n        <div class=\"fm-card\" data-fm-topic=\"Simple & Compound Microscopes\"><h4>20. Simple & Compound Microscopes</h4>Simple: M = D/f (normal), M = 1 + D/f (at D = 25 cm)<br>Compound: M = &minus;(v<sub>o</sub>/u<sub>o</sub>)(D/f<sub>e</sub>) &middot; L = |v<sub>o</sub>| + |u<sub>e</sub>|<br>Normal adj: M &asymp; (L/f<sub>o</sub>)(D/f<sub>e</sub>)</div>\n        <div class=\"fm-card\" data-fm-topic=\"Astronomical & Reflecting Telescopes\"><h4>21. Astronomical & Reflecting Telescopes</h4>Normal adj (&infin;): M = f<sub>o</sub>/f<sub>e</sub>, L = f<sub>o</sub> + f<sub>e</sub><br>Final image at D: M = (f<sub>o</sub>/f<sub>e</sub>)(1 + f<sub>e</sub>/D), L = f<sub>o</sub> + |u<sub>e</sub>|<br>Reflecting: free of chromatic &amp; spherical aberration</div>\n        <div class=\"fm-card\" data-fm-topic=\"Eye Defects, Rainbows & Chromatic Aberration\"><h4>22. Eye Defects, Rainbows & Chromatic Aberration</h4>Myopia: concave lens (f = &minus;far point)<br>Hypermetropia: convex lens (1/f = 1/(&minus;NP) &minus; 1/(&minus;25))<br>Rainbow: primary 1 TIR (R out), secondary 2 TIR (V out)<br>Chromatic: f<sub>v</sub> &minus; f<sub>r</sub> &asymp; &omega; f</div>\n      </div>",
  buildData: function(h) {
    const letters = ["A","B","C","D"];
    const SL = window.SLIDES || {};
    const EG = window.EGQS || {};
    const QR = window.QRS || {};
    const CI = window.CONCEPT_IMGS || {};
    const qs = ITEMS.map(it => {
      const k = String(it.num);
      const isBase = it.kind === "base";
      const corrLetters = (it.correct || []).map(idx => letters[idx] || String(idx));
      const yrCode = (YEAR_MAP && YEAR_MAP[k]) || (it.tag ? "" : "class");
      let yrn = 0;
      const m = String(it.tag || yrCode).match(/(20\d{2})/);
      if (m) yrn = parseInt(m[1], 10);
      else if (yrCode === "older") yrn = 2021;
      const csid = (CONCEPT_MAP && CONCEPT_MAP[k]) || "";
      const ctitle = (CONCEPT_TITLES && CONCEPT_TITLES[csid]) || "";
      return {
        n: it.num,
        kind: isBase ? "base" : "pyq",
        lec: it.lec || 0,
        text: isBase ? (it.q_html || "") : "",
        opts: isBase ? (it.opts || []) : [],
        ostyle: it.opt_style || "A",
        cols: 2,
        dimg: "",
        egimg: !isBase && it.eg_key ? (EG[it.eg_key] || "") : "",
        solImgs: (it.slides || []).map(sid => SL[sid] || "").filter(Boolean),
        tid: (TOPIC_MAP && TOPIC_MAP[k]) || "",
        lv: Number((LEVEL_MAP && LEVEL_MAP[k]) || 3),
        mode: it.qmode || "subj",
        ans: it.ans_html || "",
        numstr: it.num_ans != null ? String(it.num_ans) : h.stripTags(it.ans_html || ""),
        corr: corrLetters,
        num: it.num_ans != null ? Number(it.num_ans) : null,
        yr: it.tag || "",
        yrn: yrn,
        yrCode: yrCode,
        oos: false,
        egurl: it.sol_url || "",
        qrimg: it.qr_key ? (QR[it.qr_key] || "") : "",
        cimg: csid ? (CI[csid] || SL[csid] || "") : "",
        ctitle: ctitle,
        aisol: (window.RO_AISOL && window.RO_AISOL[String(it.num)]) || "",
        gurl: it.google_url || "",
        kw: h.stripTags(it.q_html || "") + " " + (it.tag || "")
      };
    });
    const topics = TOPIC_ORDER.map(name => ({ id: name, name }));
    return {
      qs,
      topics,
      topicMap: Object.fromEntries(topics.map(t => [t.id, t.name])),
      formulaHtml: this.formulaHtml,
      formulaCount: topics.length
    };
  }
});
