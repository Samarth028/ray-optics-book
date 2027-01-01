// Chapter 6: Moving Charges & Magnetism + Magnetism & Matter — Runner & Registration
window.registerChapter({
  id: "moving-charges-and-magnetism",
  tag: "CHAPTER 6",
  name: "Moving Charges & Magnetism",
  title: "Moving Charges & Magnetism + Magnetism & Matter — Interactive Solution Book",
  sub: "Questions 1–193 · 11 Topics · Clean Unannotated Year-Free Problems · Step-by-Step Solutions & QR",
  desc: "Complete Class 12 JEE Magnetism & Matter revision notes (24 key concept slides) + 193 curated year-free JEE problems with offline solutions, formulas, and QR links.",
  pills: ["193 Questions", "11 Topics", "Notes + Solutions"],
  bmKey: "mag_bookmarks_v1",
  maxLec: 1,
  hasOos: false,
  runnerFile: "chapter_magnetism.js",
  scripts: ["mag_data_meta.js", "mag_data_aisol.js", "mag_data_concepts_1.js", "mag_data_egqs_1.js", "mag_data_egqs_2.js", "mag_data_egqs_3.js", "mag_data_eg_qr_1.js"],
  buildData: function(h) {
    return h.buildStandardChapterData(
      window.MAG_META, null, window.MAG_CONCEPTS,
      null, window.MAG_EGQS, window.MAG_EG_QR, window.MAG_AISOL
    );
  }
});
