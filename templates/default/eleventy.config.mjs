// Eleventy turns src/ into _site/. Reef runs this for you with `reef serve`.
// You normally don't need to touch this file — edit things in src/ instead.
export default function (eleventyConfig) {
  // Copy CSS and assets straight through to the build.
  eleventyConfig.addPassthroughCopy({ "src/css": "css" });
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });

  // Watch CSS so edits live-reload (the whole point of the refine loop).
  eleventyConfig.addWatchTarget("./src/css/");

  // Date helpers for the blog: readable for display, ISO for <time datetime>.
  eleventyConfig.addFilter("readableDate", (d) =>
    new Date(d).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    }),
  );
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString().slice(0, 10));

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
