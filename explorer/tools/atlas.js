/* Makes data/atlas.js: every crash of the official list GWTC with all its values, error bars and limits, exactly as they are published.
   1. Save the pages of the list, 20 crashes each, one after the other (their server is slow with more):
        https://gwosc.org/api/v2/catalogs/GWTC/events?include-default-parameters=true&pagesize=20&format=json&page=1   ... and so on to the last page
   2. node tools/atlas.js 2026-12-23 page1.json page2.json ...        (the date is the day you saved them)
   3. node tests/atlas.test.js   and, on the page, the button that compares it with gwosc.org */
"use strict";
const fs = require("fs"), path = require("path"), [, , day, ...pages] = process.argv; if (!/^\d{4}-\d\d-\d\d$/.test(day || "") || !pages.length) { console.log("node tools/atlas.js 2026-12-23 page1.json page2.json ..."); process.exit(1); }
const NAMES = ["mass_1_source", "mass_2_source", "total_mass_source", "chirp_mass_source", "final_mass_source", "chi_eff", "luminosity_distance", "redshift", "network_matched_filter_snr", "far", "p_astro"], UNITS = { M_sun: 1, Mpc: 1, "1/yr": 1, "yr^-1": 1, "": 1 };
let count = 0; const all = pages.flatMap(p => { const r = JSON.parse(fs.readFileSync(p, "utf8")); count = r.results_count; return r.results; });
if (all.length !== count || new Set(all.map(e => e.name)).size !== count) throw new Error(`the list has ${count} crashes, here are ${all.length}`);
/* one value: [value, error down, error up, decimals, limit]; the limit is 1 for "at most" and 2 for "at least". What is not published stays null */
const value = p => { if (!p) return null; if (!UNITS[p.unit]) throw new Error("new unit: " + p.unit); const v = [p.best, p.lower_error, p.upper_error, p.decimal_places, p.is_upper_limit ? 1 : p.is_lower_limit ? 2 : 0]; if (typeof v[0] !== "number" || (v[1] === null) !== (v[2] === null) || v[1] > 0 || v[2] < 0) throw new Error("strange value: " + JSON.stringify(p)); return v; };
const rows = all.sort((a, b) => a.gps - b.gps).map(e => { const other = e.default_parameters.filter(p => !NAMES.includes(p.name)); if (other.length) throw new Error("new quantity: " + other[0].name); return [e.name, e.version, e.catalog, e.detectors.join(""), e.gps, ...NAMES.map(n => value(e.default_parameters.find(p => p.name === n)))]; });
const text = `/* All crashes in GWTC, the official list of LIGO, Virgo and KAGRA, unchanged. Source: Gravitational Wave Open Science Center, gwosc.org, licence CC BY 4.0. Saved on ${day}. Made by tools/atlas.js
   One row: name, version, catalogue, detectors, GPS time, then the values in the order of "names". One value: [value, error down, error up, decimals, limit: 1 at most, 2 at least]. Errors are 90% intervals. null: not published */
(typeof window === "undefined" ? globalThis : window).BH_ATLAS = { day: "${day}", names: ${JSON.stringify(NAMES)}, rows: [
${rows.map(r => JSON.stringify(r)).join(",\n")}
] };
`;
fs.writeFileSync(path.join(__dirname, "../data/atlas.js"), text); console.log(rows.length + " crashes, " + rows.reduce((s, r) => s + r.slice(5).filter(Boolean).length, 0) + " values, " + Math.round(text.length / 1024) + " kB");
