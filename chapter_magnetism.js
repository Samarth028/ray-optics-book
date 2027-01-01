// Chapter 6: Moving Charges & Magnetism + Magnetism & Matter — Runner & Registration
window.registerChapter({
  id: "moving-charges-and-magnetism",
  tag: "CHAPTER 6",
  name: "Moving Charges & Magnetism",
  title: "Moving Charges & Magnetism + Magnetism & Matter — Interactive Solution Book",
  sub: "Questions 1–277 · 12 Topics · 137 Class Notes (Handwritten Slides) + 140 Year-Free PYQs",
  desc: "Complete Class 12 JEE Moving Charges & Magnetism + Magnetism & Matter: 12 topic concept sheets, 137 unannotated Class Notes problems with original handwritten solutions, and 140 year-free PYQs with ExamGOAL QR links.",
  pills: ["277 Questions", "12 Topics", "Handwritten + QR"],
  bmKey: "mag_bookmarks_v2",
  maxLec: 12,
  hasOos: false,
  runnerFile: "chapter_magnetism.js",
  scripts: ["mag_data_meta.js", "mag_data_concepts_1.js", "mag_data_diags_1.js", "mag_data_diags_2.js", "mag_data_diags_3.js", "mag_data_slides_1.js", "mag_data_slides_2.js", "mag_data_slides_3.js", "mag_data_egqs_1.js", "mag_data_egqs_2.js", "mag_data_egqs_3.js", "mag_data_eg_qr_1.js", "mag_data_eg_qr_2.js"],
  buildData: function(h) {
    return h.buildStandardChapterData(
      window.MAG_META, window.MAG_SLIDES, window.MAG_CONCEPTS,
      window.MAG_DIAGS, window.MAG_EGQS, window.MAG_EG_QR, null
    );
  }
});
