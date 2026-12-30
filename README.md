# Appreciation Labels SWC

A tiny front end tool that prints A4 appreciation labels with the exact four line layout: title, recipient, centre, date. It includes crop marks, live font control, adjustable side margins per label and multi label per page. It supports basic superscript or subscript in the recipient and date lines via HTML tags.

## Quick start
Open `index.html` in a browser. Type your lines as a block. Use the slider to tune the type scale. Choose how many labels you want on a page. Hit Download A4 PDF when ready.

## Superscripts and subscripts
You can include `<sup>` or `<sub>` in the recipient line and the date line. Example: `3<sup>rd</sup> October 2025`.

## Tech
Vanilla HTML, CSS and JavaScript. For export it uses html2canvas and jsPDF from a CDN.

## Tool update

Set the default and Today button to the local date even near midnight.
