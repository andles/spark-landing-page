"""Builds public/templates/packing-slip-template.xlsx, the free download on
/packing-slip-template/. Run: python3 scripts/templates/packing_slip_template.py
Requires openpyxl. The example rows are illustrative, not Spark data."""
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side

OUT = Path(__file__).resolve().parents[2] / "public" / "templates" / "packing-slip-template.xlsx"
LINE_ROWS = 18
thin = Side(style="thin", color="C9CED6")
box = Border(left=thin, right=thin, top=thin, bottom=thin)
head_fill = PatternFill("solid", fgColor="1F2937")
input_fill = PatternFill("solid", fgColor="F3F6FA")

wb = Workbook()
ws = wb.active
ws.title = "Packing Slip"
ws.sheet_view.showGridLines = False
for col, width in zip("ABCDEF", (18, 40, 12, 12, 14, 4)):
    ws.column_dimensions[col].width = width

ws["A1"] = "PACKING SLIP"
ws["A1"].font = Font(size=20, bold=True)
ws["A2"] = "Your Company Name"
ws["A2"].font = Font(size=12, bold=True)
ws["A3"] = "Street address, City, State ZIP"
ws["A4"] = "Phone / email"

meta = [("Order number", "SO-1001"), ("Order date", ""), ("Ship date", ""), ("Ship via", ""), ("Tracking number", ""), ("Box", "1 of 1")]
for i, (label, value) in enumerate(meta, start=1):
    ws.cell(row=i, column=4, value=label).font = Font(bold=True)
    cell = ws.cell(row=i, column=5, value=value)
    cell.fill = input_fill
    cell.border = box


def block(row, col, title, lines, span):
    ws.cell(row=row, column=col, value=title).font = Font(bold=True, color="FFFFFF")
    for c in range(col, col + span):
        ws.cell(row=row, column=c).fill = head_fill
    for offset, text in enumerate(lines, start=1):
        cell = ws.cell(row=row + offset, column=col, value=text)
        if span > 1:
            ws.merge_cells(start_row=row + offset, start_column=col, end_row=row + offset, end_column=col + span - 1)
        cell.fill = input_fill


block(8, 1, "SHIP TO", ["Customer name", "Street address", "City, State ZIP", "Phone"], 2)
block(8, 4, "BILL TO", ["Same as ship to, or billing name", "Street address", "City, State ZIP", ""], 2)

header_row = 14
for c, title in enumerate(["SKU", "Description", "Ordered", "Shipped", "Backordered"], start=1):
    cell = ws.cell(row=header_row, column=c, value=title)
    cell.font = Font(bold=True, color="FFFFFF")
    cell.fill = head_fill
    cell.alignment = Alignment(horizontal="center")
    cell.border = box

examples = [("MUG-12", "Ceramic mug, 12 oz (example)", 12, 12), ("CAR-1L", "Glass carafe, 1 L (example)", 6, 4)]
first = header_row + 1
last = header_row + LINE_ROWS
for r in range(first, last + 1):
    values = examples[r - first] if r - first < len(examples) else (None, None, None, None)
    for c, value in enumerate(values, start=1):
        cell = ws.cell(row=r, column=c, value=value)
        cell.border = box
        cell.fill = input_fill
    back = ws.cell(row=r, column=5, value=f'=IF(C{r}="","",MAX(0,C{r}-N(D{r})))')
    back.border = box
    back.alignment = Alignment(horizontal="right")

tot = last + 1
ws.cell(row=tot, column=2, value="Total units").font = Font(bold=True)
ws.cell(row=tot, column=2).alignment = Alignment(horizontal="right")
for c, col in ((3, "C"), (4, "D"), (5, "E")):
    cell = ws.cell(row=tot, column=c, value=f"=SUM({col}{first}:{col}{last})")
    cell.font = Font(bold=True)
    cell.border = box

notes = tot + 2
ws.cell(row=notes, column=1, value="Notes").font = Font(bold=True)
ws.merge_cells(start_row=notes + 1, start_column=1, end_row=notes + 3, end_column=5)
ws.cell(row=notes + 1, column=1).fill = input_fill
ws.cell(row=notes + 1, column=1).alignment = Alignment(vertical="top", wrap_text=True)

foot = notes + 5
ws.cell(row=foot, column=1, value="Please check the items against this slip. Backordered items ship separately. Questions or returns: contact us with your order number.").font = Font(italic=True, size=9, color="6B7280")
ws.cell(row=foot + 1, column=1, value="Free template from sparkinventory.com/packing-slip-template/").font = Font(size=8, color="9CA3AF")

ws.print_area = f"A1:E{foot + 1}"
ws.page_setup.fitToWidth = 1
ws.page_setup.fitToHeight = 1
ws.sheet_properties.pageSetUpPr.fitToPage = True

how = wb.create_sheet("How to use")
how.column_dimensions["A"].width = 100
for i, text in enumerate([
    "How to use this packing slip template",
    "1. Replace 'Your Company Name' and the address with your own. Add a logo above row 1 if you like.",
    "2. Fill in the order number, dates, shipping method and tracking number, and the ship-to and bill-to addresses.",
    "3. Add one line per item: SKU, description, quantity ordered and quantity shipped. Backordered units and the totals calculate themselves.",
    "4. For a shipment in more than one box, print one slip per box and fill in 'Box 1 of 3' and so on.",
    "5. Delete the two example lines before you print. Leave prices off: they belong on the invoice.",
    "Google Sheets: File > Import > Upload this file. The formulas carry over.",
    "Spark Inventory prints a packing slip for every package you pack, straight from the order: sparkinventory.com",
], start=1):
    cell = how.cell(row=i, column=1, value=text)
    cell.alignment = Alignment(wrap_text=True)
    if i == 1:
        cell.font = Font(size=14, bold=True)

wb.properties.creator = "Spark Inventory"
wb.properties.title = "Packing Slip Template"
OUT.parent.mkdir(parents=True, exist_ok=True)
wb.save(OUT)
print(OUT)
