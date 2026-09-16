# JLPT vocabulary data

The N5–N1 card decks in this directory are derived from
[OpenJLPT](https://github.com/evanclan/OpenJLPT), revision
`c42fd9fa3777bfc1775446f7c418d549dfd6e4cf`.

OpenJLPT combines Jonathan Waller's community JLPT level lists with openly
licensed dictionary data. The JLPT does not publish official post-2010
vocabulary lists, so these levels are comprehensive study approximations, not
official test specifications.

## Transformation

`scripts/import-openjlpt-vocabulary.mjs <openjlpt>/data/json/vocab` rebuilds
the JSON files from the pinned revision. The output is deterministic, so the
committed files can be verified by re-running the script and diffing. It:

- retains the Japanese expression and reading;
- uses the expression itself when a kana-only entry has no separate reading;
- reduces alternative spellings ("A/B", "A B", "A(B)") in either field to a
  single spelling, falling back to the next alternative when the first would
  duplicate an existing card;
- keeps the first English gloss so moving cards stay readable, after removing
  leaked dictionary markup: numbered senses ("1. gaudy"), abbreviated JMdict
  codes ("(n)", "(uk)", "(abbr)"), language-origin notes ("(fr: enquete)") and
  notes truncated by the upstream comma split; abbreviated register markers are
  spelled out instead ("(hon)" becomes "(honorific)"). A gloss that is empty
  after cleaning falls through to the next one;
- removes exact expression-and-reading duplicates within a level;
- applies the hand corrections listed in the script for rows that are malformed
  in the pinned revision (mojibake, placeholder glosses, part-of-speech notes in
  the reading column, glosses copied from a different homograph). A correction
  that no longer matches its row fails the import; and
- omits examples and metadata that the slash game does not render.

Any remaining non-kana reading, non-Japanese expression or empty gloss fails
the import instead of being written.

Generated card counts (raw files):

- N5: 661
- N4: 632
- N3: 1,784
- N2: 1,793
- N1: 3,461

## Runtime merge

`src/data/jlptVocabulary.ts` builds the decks the game uses. N5 is the 150
hand-authored story cards, then the small N5 supplement, then the community
N5 deck, dropping community cards that only respell a story card (same reading
and meaning). Every other level drops any expression-and-reading identity that
a lower level already lists, so N4–N1 contain only vocabulary that is new at
that level. Effective deck sizes, enforced by `scripts/validate-content.mjs`:

- N5: 671
- N4: 630
- N3: 1,753
- N2: 1,788
- N1: 3,454

## License and attribution

The derived JSON data is distributed under CC BY-SA 4.0. See
`LICENSE-CC-BY-SA-4.0.txt` and `OPENJLPT-NOTICE.md` in this directory for the
license and upstream attribution.
