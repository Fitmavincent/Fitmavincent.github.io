// Astro asks for SVGO, but only runs it if `svgOptimizer` is set in
// astro.config.ts. This site doesn't, so package.json puts this file in its
// place and none of SVGO's own packages are installed.
throw new Error(
  "SVGO is left out of this site. To use it, see “The package left out” in README.md.",
)
