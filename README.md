# Search Guru

**[Open Search Guru](https://shi30.github.io/search-guru/)** · Research beta developed by Shivam Pandit

Enter a topic or an author. Add a question if you have one. The default shortlist shows up to ten close matches. The site runs in a modern browser with an internet connection. No sign-in, installation or API key is required. The first search downloads about 20 MB of model and runtime files.

## Try a search

Choose **Biophysics**, then **Search & verify**. Open a title to inspect its abstract, matching terms, publication links and available article passages. Use **Related** to explore background reading. **Search audit** shows the sources and exclusions.

Expand **Author, years, journal & access**. Try *phase separation* with author *Tanja Mittag*, years *2020* through *2026* and *Nature Portfolio*. Select **Apply & search**. Publication years include both boundaries. A name can refer to several people. Last-author position is a filter, never proof of group leadership. Full names can miss records with initials. **Author-only** searches use Europe PMC and default to newest first. Filtered searches are capped samples and can omit older papers, less common publisher imprints and incomplete records.

Select **Shared concepts** for recurring terms or **Compare evidence** for candidate agreement, opposing claims, author-reported gaps and source passages from the first ten visible studies. Refresh the comparison once article checks finish. The rule looks for explicit, shared factor and outcome wording in the same sentence. It can miss disagreement expressed differently. It cannot determine whether systems are comparable or whether a research question remains open today.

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
