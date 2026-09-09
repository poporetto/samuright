# JLPT vocabulary data

The N5–N1 card decks in this directory are derived from
[OpenJLPT](https://github.com/evanclan/OpenJLPT), revision
`c42fd9fa3777bfc1775446f7c418d549dfd6e4cf`.

OpenJLPT combines Jonathan Waller's community JLPT level lists with openly
licensed dictionary data. The JLPT does not publish official post-2010
vocabulary lists, so these levels are comprehensive study approximations, not
official test specifications.

## Transformation

`scripts/import-openjlpt-vocabulary.mjs` creates the game-ready files by:

- retaining the Japanese expression and reading;
- using the expression itself when a kana-only entry has no separate reading;
- selecting the first display spelling when the source lists alternatives;
- retaining the first English gloss to keep moving cards readable;
- removing exact expression-and-reading duplicates; and
- correcting five known malformed or placeholder fields in the pinned source;
- omitting examples and metadata that the slash game does not render.

Generated card counts:

- N5 source deck: 661 (merged with the 150 hand-authored story cards at runtime
  for 670 unique expression-and-reading cards)
- N4: 632
- N3: 1,784
- N2: 1,793
- N1: 3,463

## License and attribution

The derived JSON data is distributed under CC BY-SA 4.0. See
`LICENSE-CC-BY-SA-4.0.txt` and `OPENJLPT-NOTICE.md` in this directory for the
license and upstream attribution.
