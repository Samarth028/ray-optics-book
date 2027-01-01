// Chapter 3: Electromagnetic Waves — Runner & Registration
window.registerChapter({
  id: "em-waves",
  tag: "CHAPTER 3",
  name: "Electromagnetic Waves",
  title: "Electromagnetic Waves — Interactive Solution Book",
  sub: "Questions 1–67 · Typeset Class Notes + PYQs · Tap options to check · Handwritten Solutions, Concept Notes",
  desc: "Complete class notes with typeset questions, vector diagrams, handwritten solutions, concept notes, formula sheets, and PYQs.",
  pills: ["67 Questions", "5 Topics", "Class Notes + PYQs"],
  bmKey: "emw_bookmarks_v1",
  maxLec: 1,
  hasOos: false,
  runnerFile: "chapter_em_waves.js",
  scripts: [
    "emw_data_meta.js", "emw_data_aisol.js",
    "emw_data_concepts_1.js", "emw_data_slides_1.js", "emw_data_slides_2.js"
  ],
  buildData: function(h) {
    return h.buildStandardChapterData(
      window.EMW_META, window.EMW_SLIDES, window.EMW_CONCEPTS,
      null, null, null, window.EMW_AISOL
    );
  }
});
