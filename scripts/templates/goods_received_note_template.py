"""Builds public/templates/goods-received-note-template.xlsx, the free download
on /goods-received-note-template/. Run:
python3 scripts/templates/goods_received_note_template.py
Requires openpyxl. The example rows are illustrative, not Spark data."""
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side

OUT = Path(__file__).resolve().parents[2] / "public" / "templates" / "goods-received-note-template.xlsx"
LINE_ROWS = 18
thin = Side(style="thin", color="C9CED6")
box = Border(left=thin, right=thin, top=thin, bottom=thin)
head_fill = PatternFill("solid", fgColor="1F2937")
input_fill = PatternFill("solid", fgColor="F3F6FA")

wb = Workbook()
ws = wb.active
ws.title = "Goods Received Note"
ws.sheet_view.showGridLines = False
for col, width in zip("ABCDEFGH", (16, 34, 11, 11, 11, 11, 12, 26)):
    ws.column_dimensions[col].width = width

ws["A1"] = "GOODS RECEIVED NOTE"
ws["A1"].font = Font(size=20, bold=True)
ws["A2"] = "Your Company Name"
ws["A2"].font = Font(size=12, bold=True)
ws["A3"] = "Receiving address"

meta = [("GRN number", "GRN-0001"), ("Date received", ""), ("Supplier", ""), ("PO number", "PO-1001"), ("Delivery note no.", ""), ("Carrier", "")]
for i, (label, value) in enumerate(meta, start=1):
    ws.cell(row=i, column=6, value=label).font = Font(bold=True)
    cell = ws.cell(row=i, column=7, value=value)
    ws.merge_cells(start_row=i, start_column=7, end_row=i, end_column=8)
    cell.fill = input_fill
    cell.border = box

header_row = 9
titles = ["SKU", "Description", "Ordered", "Received", "Rejected", "Accepted", "Short / over", "Reason / notes"]
for c, title in enumerate(titles, start=1):
    cell = ws.cell(row=header_row, column=c, value=title)
    cell.font = Font(bold=True, color="FFFFFF")
    cell.fill = head_fill
    cell.alignment = Alignment(horizontal="center")
    cell.border = box

examples = [("MUG-12", "Ceramic mug, 12 oz (example)", 48, 48, 2, None, None, "2 chipped"), ("CAR-1L", "Glass carafe, 1 L (example)", 24, 20, 0, None, None, "4 to follow")]
first = header_row + 1
last = header_row + LINE_ROWS
for r in range(first, last + 1):
    values = examples[r - first] if r - first < len(examples) else (None,) * 8
    for c, value in enumerate(values, start=1):
        if c in (6, 7):
            continue
        cell = ws.cell(row=r, column=c, value=value)
        cell.border = box
        cell.fill = input_fill
    acc = ws.cell(row=r, column=6, value=f'=IF(D{r}="","",MAX(0,N(D{r})-MIN(N(E{r}),N(D{r}))))')
    var = ws.cell(row=r, column=7, value=f'=IF(OR(C{r}="",D{r}=""),"",N(D{r})-N(C{r}))')
    for cell in (acc, var):
        cell.border = box
        cell.alignment = Alignment(horizontal="right")

tot = last + 1
ws.cell(row=tot, column=2, value="Totals").font = Font(bold=True)
ws.cell(row=tot, column=2).alignment = Alignment(horizontal="right")
for c, col in ((3, "C"), (4, "D"), (5, "E"), (6, "F"), (7, "G")):
    cell = ws.cell(row=tot, column=c, value=f"=SUM({col}{first}:{col}{last})")
    cell.font = Font(bold=True)
    cell.border = box

sign = tot + 2
for offset, label in enumerate(["Received by", "Signature", "Inspected by", "Put-away location"]):
    ws.cell(row=sign + offset, column=1, value=label).font = Font(bold=True)
    ws.merge_cells(start_row=sign + offset, start_column=2, end_row=sign + offset, end_column=4)
    ws.cell(row=sign + offset, column=2).fill = input_fill
    ws.cell(row=sign + offset, column=2).border = box

foot = sign + 5
ws.cell(row=foot, column=1, value="Short / over = received minus ordered: negative is short, positive is over. Accepted = received minus rejected.").font = Font(italic=True, size=9, color="6B7280")
ws.cell(row=foot + 1, column=1, value="Free template from sparkinventory.com/goods-received-note-template/").font = Font(size=8, color="9CA3AF")

ws.print_area = f"A1:H{foot + 1}"
ws.page_setup.orientation = "landscape"
ws.page_setup.fitToWidth = 1
ws.page_setup.fitToHeight = 1
ws.sheet_properties.pageSetUpPr.fitToPage = True

how = wb.create_sheet("How to use")
how.column_dimensions["A"].width = 100
for i, text in enumerate([
    "How to use this goods received note template",
    "1. Replace 'Your Company Name' and the address with your own.",
    "2. When a delivery arrives, fill in the GRN number, date received, supplier, PO number and the supplier's delivery note number.",
    "3. Add one line per SKU on the purchase order: quantity ordered, quantity you counted as received, and any units rejected.",
    "4. Accepted units and short / over quantities calculate themselves. Write the reason for every rejection or shortage.",
    "5. The receiver signs, notes where the stock was put away, and passes the GRN to accounts to match against the supplier's invoice.",
    "6. Delete the two example lines before you use it.",
    "Google Sheets: File > Import > Upload this file. The formulas carry over.",
    "Spark Inventory receives purchase orders line by line on the web or by mobile scan: sparkinventory.com",
], start=1):
    cell = how.cell(row=i, column=1, value=text)
    cell.alignment = Alignment(wrap_text=True)
    if i == 1:
        cell.font = Font(size=14, bold=True)

wb.properties.creator = "Spark Inventory"
wb.properties.title = "Goods Received Note Template"
OUT.parent.mkdir(parents=True, exist_ok=True)
wb.save(OUT)
print(OUT)
