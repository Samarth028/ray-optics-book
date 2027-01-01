// Chapter 4: Wave Optics — Runner & Registration
window.registerChapter({
  id: "wave-optics",
  tag: "CHAPTER 4",
  name: "Wave Optics",
  title: "Wave Optics — Interactive Solution Book",
  sub: "Questions 1–134 · Typeset Class Notes (L1–L6) + JEE Main PYQs · Tap options to check · Solutions, Concept Notes & ExamGOAL Links",
  desc: "Complete class notes (L1–L6) with typeset questions, optical diagrams, handwritten solutions, concept notes, and JEE Main PYQs.",
  pills: ["134 Questions", "5 Topics", "L1–L6 + PYQs"],
  bmKey: "wo_bookmarks_v1",
  maxLec: 6,
  hasOos: false,
  runnerFile: "chapter_wave_optics.js",
  scripts: [
    "wo_data_meta.js", "wo_data_aisol.js", "wo_data_concepts_1.js",
    "wo_data_eg_qr_1.js", "wo_data_slides_1.js", "wo_data_slides_2.js", "wo_data_slides_3.js"
  ],
  buildData: function(h) {
    return h.buildStandardChapterData(
      window.WO_META, window.WO_SLIDES, window.WO_CONCEPTS,
      null, null, window.WO_EG_QR, window.WO_AISOL
    );
  }
});
