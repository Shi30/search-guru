# Search Guru

**[Open Search Guru](https://shi30.github.io/search-guru/)** · Research beta developed by Shivam Pandit

Enter a topic or an author. Add a question if you have one. The default shortlist shows up to ten close matches. The site runs in a modern browser with an internet connection. No sign-in, installation or API key is required. The first search downloads about 20 MB of model and runtime files.

## Try a search

Choose **Biophysics**, then **Search & verify**. Open a title to inspect its abstract, matching terms, publication links and available article passages. Use **Related** to explore background reading. **Search audit** shows the sources and exclusions.

Expand **Author, years, journal & access**. Try *phase separation* with author *Tanja Mittag*, years *2020* through *2026* and *Nature Portfolio*. Select **Apply & search**. Publication years include both boundaries. A name can refer to several people. Last-author position is a filter, never proof of group leadership. Full names can miss records with initials. **Author-only** searches use Europe PMC and default to newest first. Filtered searches are capped samples and can omit older papers, less common publisher imprints and incomplete records.

Open **Compare evidence** to compare up to ten papers in your current list. **Compare three papers** starts with the first three. Toggle the numbered buttons to focus on a subset. Open **Evidence** under a row to see the exact passages and publication links. Refresh when new article text is ready.

The matrix separates the study, system or method, observation and interpretation check. Descriptions come from the available text. Categories describe wording and study context, not a quality score. The comparison quotes selected sentences for general searches and uses source-dependent paraphrase rules for recognized LEA patterns. These rules never add papers or set their rank. Checks in the final column can be reading advice rather than limitations reported by the authors.

Direction matching compares a factor and an outcome in the same sentence. Reviews, identical passages and many uncertain or cited claims are excluded. Differing methods or conditions can still make matches misleading. Zero pairs means no comparable wording was detected. **Questions raised** shows the authors' own wording, which may describe the motivation for a study or an issue answered elsewhere.

## Reproduce the LEA check

Use **More examples → Which LEA proteins undergo LLPS?** or enter **LEA proteins** with that question. The search also recognizes late embryogenesis abundant proteins. A close match needs phase separation or condensate wording near the protein family in the title or a single abstract sentence. Papers mentioning the two separately can be found in Related. Coverage and ordering vary with live indexes and filters.

| Source checked | What to look for |
| --- | --- |
| [Belott et al., Fig. 5](https://pmc.ncbi.nlm.nih.gov/articles/PMC7959570/) | AfrLEA6. Loss of both SMP repeats and removal of one repeat gave different outcomes. |
| [Janis et al., Fig. 9](https://pmc.ncbi.nlm.nih.gov/articles/PMC8946055/#biomolecules-12-00425-f009) | AfLEA1 during drying in vitro. RNA shifted onset. LLPS was also observed without RNA at severe dehydration. |
| [Ginsawaeng et al., Figs. 2 and 5 and abstract](https://www.mdpi.com/2218-273X/11/12/1770) | Distinguish hydration-sensitive LEA9 condensates in seeds from liquid-like dimer droplets in a leaf assay. The abstract qualifies the LLPS interpretation. |
| [Wu et al., indexed abstract](https://pubmed.ncbi.nlm.nih.gov/40543224/) | Short peptides modulated LLPS in mixtures. This alone does not demonstrate self-separation of an intact protein. |
| [Pantelić et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC8998581/) | An in silico study proposes condensate formation. Treat this as a prediction. |
| [Hernández-Sánchez et al.](https://doi.org/10.1093/jxb/erac293) | A review provides context and should not count as independent replication. |

These references document a test case. They do not supply data to live searches. The reader can only show figure details when it retrieves the corresponding passages.

Access badges report what the indexes list. A free copy may be a manuscript or preprint. Some open articles block automatic retrieval. A subscription warning means a library login may be useful. If you have lawful access to a PDF, attach it in **Read** to analyze it locally.

## Reading the results

Scores measure textual relevance. A metadata match cannot certify peer review or scientific correctness. Public indexes have coverage gaps and request limits. Check partial-search warnings and open the original paper before citing it. No matches means this search could not establish a close match.

For accessible articles with a PMC identifier, the reader tries Europe PMC and then PubMed Central via NCBI. Both copies must pass the same DOI and title checks before use. The comparison displays the source and section for article passages.

## Privacy

Search terms, filter values and paper identifiers go to external scholarly services. Use public research questions. Bookmarks, tracked searches and pilot feedback stay in this browser unless you export them. The model and PDF reader run locally. See **Coverage & privacy** and **Model & licenses** in the app footer.

## Maintaining this project

GitHub Pages publishes the root of the main branch. The site is plain HTML, JavaScript and CSS. Use the GitHub pencil icon to edit a file. For larger updates, make a branch and review the changes before merging. After a change to main, check the Pages deployment under **Actions**.

| File | What to edit |
|---|---|
| [index.html](index.html) | Search form, labels, ranking, reading view, source integrations and main layout |
| [screening.js](screening.js) | Author matching, publisher groups, search filters and access labels |
| [evidence.js](evidence.js) | Comparison rules, evidence extraction and source references |
| [reader-tools.css](reader-tools.css) | White background, filters, access labels, comparison layout and responsive styles |
| [assets](assets/) | Compressed model, browser runtime, PDF reader and licenses |

Ask testers to send exported feedback privately. Feedback stays on their device until they choose to share it. Keep raw feedback, private queries and PDFs out of this public repository. Track de-identified fixes in Issues if needed.
