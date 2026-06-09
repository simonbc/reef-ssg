// Eleventy turns src/ into _site/. Reef runs this for you with `reef serve`.
// You normally don't need to touch this file — edit things in src/ instead.
export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/css": "css" });
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });

  // Watch CSS so edits live-reload.
  eleventyConfig.addWatchTarget("./src/css/");

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
