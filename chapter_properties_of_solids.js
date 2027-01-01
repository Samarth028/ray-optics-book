// Chapter 5: Properties of Solids — Runner & Registration
window.registerChapter({
  id: "properties-of-solids",
  tag: "CHAPTER 5",
  name: "Properties of Solids",
  title: "Properties of Solids — Interactive Solution Book",
  sub: "Questions 1–82 · Class Notes (L1–L2) + All JEE Main 2021–2023 & Selected 2026 PYQs · Step-by-Step Solutions & QR",
  desc: "Complete 11th JEE revision notes (L1–L2) + 63 JEE Main PYQs (all 2021–2023 + 10 from 2026) with offline solutions, concept slides, and QR links.",
  pills: ["82 Questions", "4 Topics", "L1–L2 + 2021–23 & 26 PYQs"],
  bmKey: "pos_bookmarks_v1",
  maxLec: 2,
  hasOos: false,
  runnerFile: "chapter_properties_of_solids.js",
  scripts: [
    "pos_data_meta.js", "pos_data_aisol.js",
    "pos_data_concepts_1.js", "pos_data_slides_1.js",
    "pos_data_egqs_1.js", "pos_data_eg_qr_1.js"
  ],
  buildData: function(h) {
    return h.buildStandardChapterData(
      window.POS_META, window.POS_SLIDES, window.POS_CONCEPTS,
      null, window.POS_EGQS, window.POS_EG_QR, window.POS_AISOL
    );
  }
});
