# How explorer/xhm.js is made

The wave formula IMRPhenomXHM has thousands of numbers. We did not copy them by hand. These small programs read the official source code (C, from LIGO's LALSuite) and write it as JavaScript.

| Step | File | What it does |
|---|---|---|
| 1 | `translate.js` | turns the C functions into JavaScript |
| 2 | `shrink.js` | runs them for 12,000 invented crashes, sees which old versions are never used, and cuts those away. It never cuts anything that depends on the crash |
| 3 | `join.js` | adds our own beginning (`head.js`) and end (`tail.js`) |
| 4 | `check.js` | compares the short version with the complete translation: 1500 crashes, 4 tones |

To make the file again, put these files from [LALSuite](https://git.ligo.org/lscsoft/lalsuite/-/tree/4f437519fee9fa1a9e49779b8c89e93afd094fc3/lalsimulation/lib) into one folder: all `LALSimIMRPhenomX_*` and `LALSimIMRPhenomXHM_*` (`.c` and `.h`), `LALSimIMRPhenomXUtilities.c` and `.h`, and `LALSimInspiralWaveformParams.c`. We used the version of 19 December 2026 (`4f437519`). Then:

```
sh tools/wave/make.sh <that folder>
```

It needs Node 24 and nothing else, and takes a few seconds.

LALSuite is free software under the GNU General Public License, version 2 or later. That is why this project is under the GPL too, version 3 or later: see [LICENSE](../../LICENSE).
