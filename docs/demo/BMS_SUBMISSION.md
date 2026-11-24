# BMS academic submission

BMS means **Built in Management System**. Authors: Divyan Choudhary (23bcon1995) and Nikhil Sharma (23bcon1996), JECRC University, Semester 7. Degree, branch and guide were not provided and are omitted.

The sibling directory `../BMS_Submission` contains the final 20-page DOCX/PDF report, 19-slide PPTX with speaker notes, real screenshots, official JECRC assets/source credits, and a ZIP bundle. These describe the verified development prototype, not completion of the full master brief.

## Reproduction

`scripts/capture-submission.mjs` explicitly runs real inference in an isolated temporary application profile and captures screenshots to the sibling asset directory. It requires the installed models and the separately available Playwright/Chromium. Run it only when other generation is idle. It uses public synthetic notes, never saved user profile content.

`scripts/build-submission.py` creates the editable DOCX/PPTX and diagram from those assets using Python with python-docx, python-pptx and Pillow. It expects the repository inside the existing outputs directory and Arial system fonts on macOS. PDF conversion/render review is separate; the delivered PDF was produced from the final DOCX via LibreOffice. Review all rendered pages/slides after changing content.

Assets and original URLs are in assets/sources.json; screenshot method/timestamp are in assets/screenshots.json. The report contains full numbered references and dated test evidence. The university logo and photo are institutional assets, not newly designed marks.

Use Start BMS.command and Check BMS.command for the demonstration. Legacy directory/environment/backup identifiers are intentionally unchanged.
