# Search Guru

**[Open Search Guru](https://shi30.github.io/search-guru/)** · Research beta developed by Shivam Pandit

Enter a topic or an author. Add a question if you have one. The default shortlist shows up to ten close matches. The site runs in a modern browser with an internet connection. No sign-in, installation or API key is required. The first search downloads about 20 MB of model and runtime files.

## Try a search

Choose **Biophysics**, then **Search & verify**. Open a title to inspect its abstract, matching terms, publication links and available article passages. Use **Related** to explore background reading. **Search audit** shows the sources and exclusions.

Expand **Author, years, journal & access**. Try *phase separation* with author *Tanja Mittag*, years *2020* through *2026* and *Nature Portfolio*. Select **Apply & search**. Publication years include both boundaries. A name can refer to several people. Last-author position is a filter, never proof of group leadership. Full names can miss records with initials. **Author-only** searches use Europe PMC and default to newest first. Filtered searches are capped samples and can omit older papers, less common publisher imprints and incomplete records.

Open **Compare evidence** to compare up to ten papers in your current list. **Compare three papers** starts with the first three. Toggle the numbered buttons to focus on a subset. Open **Evidence** under a row to see the exact passages and publication links. Refresh when new article text is ready.

The same comparison logic runs for every topic. Each row shows a sentence from the available text and flags interpretation issues such as a partial match, a model prediction or review evidence. Labels are automated reading aids. A single sentence may omit important details or describe background. Inspect the supporting passages before drawing conclusions.

Direction matching looks for a factor and outcome in the same sentence, and skips reviews, identical passages and many uncertain or cited claims. Different conditions can make apparent disagreement misleading. Zero pairs means no comparable wording was detected. Questions raised by authors may have been answered elsewhere or later in the same paper.

## Cross-field pilot

We tested the comparison on ten indexed abstracts per topic. All 50 highlighted sentences and 60 supporting passages could be traced to their corresponding indexed abstracts. This checks extraction fidelity only. It does not measure ranking quality, scientific accuracy or coverage. No directional pairs were identified in this sample. Separate synthetic examples exercise matching, opposite directions, negation and uncertainty. Real agreements or conflicts can be missed.

For a manual spot check, compare the selected evidence against the following sources. Live rankings vary. The site does not use these records as preset search results.

| Topic and source | Detail to check |
| --- | --- |
| [Pollination and crop yield](https://www.mdpi.com/2071-1050/13/17/9612) | Separate the effects of intercropping from a claim that pollinator diversity alone caused higher yield. |
| [Humidity and solar cells](https://doi.org/10.1007/s12598-020-01595-y) | Check the specific interfacial layer, humidity conditions and time to 80% of initial efficiency. |
| [Graph coloring](https://dmtcs.episciences.org/en/articles/3450) | The bound concerns acyclic coloring and requires maximum degree of at least five. |
| [Retrieval practice](https://pubmed.ncbi.nlm.nih.gov/17576148/) | Distinguish delaying the first test from changing the spacing of subsequent tests. Check the retention interval. |
| [Stellar activity and transit depth](https://doi.org/10.3847/1538-3881/ad09bd) | Separate individual observations from the population analysis. A nonsignificant correlation does not rule out an effect. |

Access badges report what the indexes list. A free copy may be a manuscript or preprint. Some open articles block automatic retrieval. A subscription warning means a library login may be useful. If you have lawful access to a PDF, attach it in **Read** to analyze it locally.

## Reading the results

Scores measure textual relevance. A metadata match cannot certify peer review or scientific correctness. Public indexes have coverage gaps and request limits. Check partial-search warnings and open the original paper before citing it. No matches means this search could not establish a close match.

For accessible articles with a PMC identifier, the reader tries Europe PMC and then PubMed Central via NCBI. Both copies must pass the same DOI and title checks before use. The comparison displays the source and section for article passages.

## Community activity

[Public totals](https://search-guru-activity-shi30.snappygoldfinch512.chatgpt.site/) began in January 2027. Each visit loads the live page, each completed search receives at least one successful index response, and feedback counts after Web3Forms accepts the message. Repeat actions count. Clearing a session, changing filters without searching, background feed checks and failed submissions do not add events. The totals are approximate. Blocking requests, automated activity and legitimate testing can affect them.

The live site sends one of three fixed labels to the counter. It omits cookies and referrers and sends no identifier, paper, query or form content. The counter database stores three numbers in one row. Hosting providers still process network requests. A counter outage leaves search and feedback available.

## Privacy

There is no shared search history. Results, bookmarks and tracked searches live in the open tab. Reloading, closing the tab or choosing **Clear session** clears the current state. Clear the session before handing someone your device. Previous downloads and older versions' site data may remain on your device. Clear old site data through browser settings if needed.

Search terms, filter values and paper identifiers go to external scholarly services. Use public research questions. The model and PDF reader run locally. See **Coverage & privacy** and **Model & licenses** in the footer.

**Give feedback** sends the name, email and message you enter via [Web3Forms](https://web3forms.com/privacy) to Shivam Pandit. Search Guru does not attach queries, results or files. Leave confidential information out of the message. Regular dashboard submissions are set to expire after seven days. Email copies remain in the recipient's inbox.

## License

Search Guru’s original code is available under the [MIT License](LICENSE). The bundled model, runtime, PDF reader and other third-party components retain their own licenses. Open **Model & licenses** in the website footer for those notices. Papers and abstracts remain subject to their respective terms.

## Maintaining this project

GitHub Pages publishes the root of the main branch. The site is plain HTML, JavaScript and CSS. Use the GitHub pencil icon to edit a file. For larger updates, make a branch and review the changes before merging. After a change to main, check the Pages deployment under **Actions**.

| File | What to edit |
|---|---|
| [index.html](index.html) | Search form, labels, ranking, reading view, source integrations and main layout |
| [screening.js](screening.js) | Author matching, publisher groups, search filters and access labels |
| [evidence.js](evidence.js) | Comparison rules, evidence extraction and source references |
| [reader-tools.css](reader-tools.css) | White background, filters, access labels, comparison layout and responsive styles |
| [assets](assets/) | Compressed model, browser runtime, PDF reader and licenses |

When changing a linked script or stylesheet, update its version in index.html to refresh cached files. Keep credentials, private feedback, search histories and PDFs out of the public repository. The Web3Forms submission key is public by design. Monitor spam and form limits in the provider dashboard.
