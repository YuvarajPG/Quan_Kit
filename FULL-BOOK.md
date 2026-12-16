# QuantKit full-book branch

Open /book.html on the branch build, then select the original 961-page PDF. For local hosting run `node scripts/vercel.mjs` then `python -m http.server 4173 --directory public --bind 127.0.0.1` and open http://127.0.0.1:4173/book.html. The online reader downloads PDF.js from jsDelivr and reads the chosen PDF in the browser. To work entirely offline use the builder below.

The page and answer index targets the supplied edition of R.S. Aggarwal, Quantitative Aptitude for Competitive Examinations, ISBN 978-93-525-3402-9. The repository contains page references, question positions and key letters. Keep the PDF and generated offline file private. Run `node tests/book.cjs` to verify the index and controls.

## Private offline edition

Install PyMuPDF and Pillow in a Python environment. Run `python scripts/offline.py /path/to/book.pdf` from the checkout root to generate QuantKit-Complete.html. Open that file in a browser. The offline file includes rendered pages and requires no account, external scripts or network. To regenerate the book index install Poppler and run `python scripts/reindex.py /path/to/book.pdf`. The cached text and images under scripts/.cache are private.

The 39 chapters contain 63 exercise sets. 5,530 prompts have question anchors, 5,526 have key letters, 5,476 have direct solution anchors and the remainder jump to a nearby solution page. Use the page controls to inspect adjacent explanations, shared graphs, directions or split questions. The complete reader includes all pages and 794 example shortcuts. Shortcuts are automatically detected and may miss or misidentify labels. The printed key is transcribed, not mathematically verified.

PDF page 223 duplicates 231. Average questions 68 through 83 are missing. The key omits Average 164 and 165 and Bar Graphs set 1 questions 26 and 27. Those are manual review only. The first duplicated 24 on PDF page 934 is treated as 23 in sequence.

Full-book practice stores the latest result per exercise locally and separately from the original seven-topic mode. Timed sessions are in memory until submitted. Opening solutions first marks a question unscored. In timed mode use Submit to lock each answer, then Finish quiz to review.
