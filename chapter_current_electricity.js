// Chapter 2: Current Electricity — Runner & Registration
window.registerChapter({
  id: "current-electricity",
  tag: "CHAPTER 2",
  name: "Current Electricity",
  title: "Current Electricity — Interactive Solution Book",
  sub: "Questions 1–422 · Typeset Class Notes (L1–L13) + All JEE Main 2022–2026 PYQs · Tap options to check · Concept Notes & QR",
  desc: "Complete class notes (L1–L13) with typeset questions, circuit diagrams, handwritten solutions, and all JEE Main 2022–2026 PYQs.",
  pills: ["422 Questions", "18 Topics", "L1–L13 + PYQs"],
  bmKey: "ce_bookmarks_v2",
  maxLec: 13,
  hasOos: true,
  runnerFile: "chapter_current_electricity.js",
  scripts: [
    "ce_data_meta.js", "ce_data_aisol.js", "ce_data_concepts_1.js",
    "ce_data_diags_1.js", "ce_data_diags_2.js", "ce_data_diags_3.js",
    "ce_data_eg_qr_1.js", "ce_data_egqs_1.js", "ce_data_egqs_2.js",
    "ce_data_slides_1.js", "ce_data_slides_2.js", "ce_data_slides_3.js",
    "ce_data_slides_4.js", "ce_data_slides_5.js"
  ],
  buildData: function(h) {
    return h.buildStandardChapterData(
      window.CE_META, window.CE_SLIDES, window.CE_CONCEPTS,
      window.CE_DIAG_DARK, window.CE_EG_DARK, window.CE_EG_QR, window.CE_AISOL
    );
  }
});
