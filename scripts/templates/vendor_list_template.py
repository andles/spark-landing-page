"""Builds public/templates/vendor-list-template.xlsx, the free download on
/vendor-list-template/ (vendor list plus a vendor scorecard). Run:
python3 scripts/templates/vendor_list_template.py
Requires openpyxl. The example rows are illustrative, not Spark data."""
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side

OUT = Path(__file__).resolve().parents[2] / "public" / "templates" / "vendor-list-template.xlsx"
ROWS = 25
thin = Side(style="thin", color="C9CED6")
box = Border(left=thin, right=thin, top=thin, bottom=thin)
head_fill = PatternFill("solid", fgColor="1F2937")
input_fill = PatternFill("solid", fgColor="F3F6FA")
money = '"$"#,##0.00'


def header(ws, row, titles):
    for c, title in enumerate(titles, start=1):
        cell = ws.cell(row=row, column=c, value=title)
        cell.font = Font(bold=True, color="FFFFFF")
        cell.fill = head_fill
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        cell.border = box


wb = Workbook()
ws = wb.active
ws.title = "Vendor List"
ws.sheet_view.showGridLines = False
cols = ["Vendor", "Code", "Contact", "Email", "Phone", "Supplies", "Payment terms", "Lead time (days)", "Min. order", "Approved?", "Notes"]
for i, width in enumerate((24, 10, 18, 26, 16, 24, 14, 12, 12, 11, 30), start=1):
    ws.column_dimensions[chr(64 + i)].width = width
ws["A1"] = "VENDOR LIST"
ws["A1"].font = Font(size=20, bold=True)
ws["A2"] = "Your Company Name"
ws["A2"].font = Font(size=12, bold=True)
header(ws, 4, cols)
examples = [
    ("North Supply Co. (example)", "NSC", "Dana Lee", "orders@example.com", "555-0100", "Packaging", "Net 30", 14, "$250", "Yes", "Order by Tuesday for Friday ship"),
    ("Bay Traders (example)", "BAY", "Sam Ortiz", "sales@example.com", "555-0101", "Packaging", "Net 15", 7, "500 units", "Yes", ""),
]
for r in range(5, 5 + ROWS):
    values = examples[r - 5] if r - 5 < len(examples) else (None,) * len(cols)
    for c, value in enumerate(values, start=1):
        cell = ws.cell(row=r, column=c, value=value)
        cell.border = box
        cell.fill = input_fill
ws.freeze_panes = "B5"
ws.cell(row=6 + ROWS, column=1, value="Free template from sparkinventory.com/vendor-list-template/").font = Font(size=8, color="9CA3AF")

sc = wb.create_sheet("Vendor Scorecard")
sc.sheet_view.showGridLines = False
for i, width in enumerate((26, 12, 12, 14, 12, 12, 12, 12, 10), start=1):
    sc.column_dimensions[chr(64 + i)].width = width
sc["A1"] = "VENDOR SCORECARD"
sc["A1"].font = Font(size=20, bold=True)
sc["A2"] = "Weights (should add up to 100)"
sc["A2"].font = Font(bold=True)
weights = [("On-time", 35), ("Quality", 30), ("Lead time", 20), ("Price", 15)]
for i, (label, value) in enumerate(weights):
    sc.cell(row=3, column=2 + i, value=label).font = Font(bold=True)
    cell = sc.cell(row=4, column=2 + i, value=value)
    cell.fill = input_fill
    cell.border = box
header(sc, 6, ["Vendor", "On-time %", "Quality %", "Lead time (days)", "Unit price", "Lead time score", "Price score", "Total score", "Rank"])
first, last = 7, 7 + 14
score_examples = [("North Supply Co. (example)", 96, 99, 14, 4.2), ("Bay Traders (example)", 82, 97, 7, 3.9)]
for r in range(first, last + 1):
    values = score_examples[r - first] if r - first < len(score_examples) else (None,) * 5
    for c, value in enumerate(values, start=1):
        cell = sc.cell(row=r, column=c, value=value)
        cell.border = box
        cell.fill = input_fill
        if c == 5:
            cell.number_format = money
    formulas = [
        f'=IF(D{r}="","",ROUND(MIN($D${first}:$D${last})/D{r}*100,1))',
        f'=IF(E{r}="","",ROUND(MIN($E${first}:$E${last})/E{r}*100,1))',
        f'=IF(A{r}="","",ROUND((B{r}*$B$4+C{r}*$C$4+F{r}*$D$4+G{r}*$E$4)/SUM($B$4:$E$4),1))',
        f'=IF(H{r}="","",RANK(H{r},$H${first}:$H${last}))',
    ]
    for c, formula in enumerate(formulas, start=6):
        cell = sc.cell(row=r, column=c, value=formula)
        cell.border = box
foot = last + 2
for i, text in enumerate([
    "On-time % = orders received by the promised date / orders received. Quality % = units accepted / units received.",
    "Lead time and price scores: the best vendor scores 100, the rest score best / theirs x 100. Compare vendors on the same item.",
]):
    sc.cell(row=foot + i, column=1, value=text).font = Font(italic=True, size=9, color="6B7280")

how = wb.create_sheet("How to use")
how.column_dimensions["A"].width = 100
for i, text in enumerate([
    "How to use this vendor list template",
    "1. Vendor List: one row per supplier. Keep lead time and minimum order current; buyers plan orders from them.",
    "2. Mark Approved? as Yes only for vendors who passed your checks, so new buyers know who to use.",
    "3. Vendor Scorecard: once a quarter, enter each vendor's on-time %, quality %, lead time and unit price for the same item.",
    "4. Adjust the weights to what matters most to you. Scores and ranks calculate themselves.",
    "5. Delete the example rows before you use it.",
    "Google Sheets: File > Import > Upload this file. The formulas carry over.",
    "Spark Inventory measures each vendor's lead time and on-time rate from completed purchase orders: sparkinventory.com",
], start=1):
    cell = how.cell(row=i, column=1, value=text)
    cell.alignment = Alignment(wrap_text=True)
    if i == 1:
        cell.font = Font(size=14, bold=True)

wb.properties.creator = "Spark Inventory"
wb.properties.title = "Vendor List and Scorecard Template"
OUT.parent.mkdir(parents=True, exist_ok=True)
wb.save(OUT)
print(OUT)
