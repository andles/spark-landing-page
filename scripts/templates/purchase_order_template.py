"""Builds public/templates/purchase-order-template.xlsx, the free download on
/purchase-order-template/. Run: python3 scripts/templates/purchase_order_template.py
Requires openpyxl. The example rows are illustrative, not Spark data."""
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation

OUT = Path(__file__).resolve().parents[2] / "public" / "templates" / "purchase-order-template.xlsx"
LINE_ROWS = 15
thin = Side(style="thin", color="C9CED6")
box = Border(left=thin, right=thin, top=thin, bottom=thin)
head_fill = PatternFill("solid", fgColor="1F2937")
input_fill = PatternFill("solid", fgColor="F3F6FA")

wb = Workbook()
ws = wb.active
ws.title = "Purchase Order"
ws.sheet_view.showGridLines = False
for col, width in zip("ABCDEFG", (16, 34, 10, 10, 14, 16, 4)):
    ws.column_dimensions[col].width = width

ws["A1"] = "PURCHASE ORDER"
ws["A1"].font = Font(size=20, bold=True)
ws["A2"] = "Your Company Name"
ws["A2"].font = Font(size=12, bold=True)
ws["A3"] = "Street address, City, State ZIP"
ws["A4"] = "Phone / email"

meta = [("PO number", "PO-1001"), ("Order date", ""), ("Required by", ""), ("Payment terms", "Net 30"), ("Shipping terms", "FOB destination")]
for i, (label, value) in enumerate(meta, start=1):
    ws.cell(row=i, column=5, value=label).font = Font(bold=True)
    cell = ws.cell(row=i, column=6, value=value)
    cell.fill = input_fill
    cell.border = box

def block(row, title, lines):
    ws.cell(row=row, column=1, value=title).font = Font(bold=True, color="FFFFFF")
    for c in range(1, 4):
        ws.cell(row=row, column=c).fill = head_fill
    for offset, text in enumerate(lines, start=1):
        cell = ws.cell(row=row + offset, column=1, value=text)
        ws.merge_cells(start_row=row + offset, start_column=1, end_row=row + offset, end_column=3)
        cell.fill = input_fill

block(7, "SUPPLIER", ["Supplier name", "Contact name", "Address", "Phone / email"])
ws.cell(row=7, column=5, value="SHIP TO").font = Font(bold=True, color="FFFFFF")
for c in (5, 6):
    ws.cell(row=7, column=c).fill = head_fill
for offset, text in enumerate(["Warehouse or store name", "Address", "City, State ZIP", "Receiving contact"], start=1):
    cell = ws.cell(row=7 + offset, column=5, value=text)
    ws.merge_cells(start_row=7 + offset, start_column=5, end_row=7 + offset, end_column=6)
    cell.fill = input_fill

header_row = 13
for c, title in enumerate(["SKU / part no.", "Description", "Qty", "Unit", "Unit cost", "Line total"], start=1):
    cell = ws.cell(row=header_row, column=c, value=title)
    cell.font = Font(bold=True, color="FFFFFF")
    cell.fill = head_fill
    cell.alignment = Alignment(horizontal="center")
    cell.border = box

examples = [("MUG-12", "Ceramic mug, 12 oz (example)", 120, "each", 3.40), ("BOX-S", "Gift box, small (example)", 120, "each", 0.85)]
unit_rule = DataValidation(type="list", formula1='"each,case,pack,box,pallet,kg,lb"', allow_blank=True)
ws.add_data_validation(unit_rule)
first = header_row + 1
last = header_row + LINE_ROWS
for r in range(first, last + 1):
    values = examples[r - first] if r - first < len(examples) else (None, None, None, None, None)
    for c, value in enumerate(values, start=1):
        cell = ws.cell(row=r, column=c, value=value)
        cell.border = box
        cell.fill = input_fill
    ws.cell(row=r, column=5).number_format = '"$"#,##0.00'
    total = ws.cell(row=r, column=6, value=f'=IF(OR(C{r}="",E{r}=""),"",ROUND(C{r}*E{r},2))')
    total.number_format = '"$"#,##0.00'
    total.border = box
    unit_rule.add(f"D{r}")

summary = last + 2
rows = [
    ("Subtotal", f"=SUM(F{first}:F{last})"),
    ("Tax rate", 0),
    ("Tax", f"=ROUND(F{summary}*F{summary + 1},2)"),
    ("Shipping", 0),
    ("TOTAL", f"=F{summary}+F{summary + 2}+F{summary + 3}"),
]
for i, (label, value) in enumerate(rows):
    r = summary + i
    ws.cell(row=r, column=5, value=label).font = Font(bold=True)
    cell = ws.cell(row=r, column=6, value=value)
    cell.border = box
    cell.number_format = "0.00%" if label == "Tax rate" else '"$"#,##0.00'
    if label in ("Tax rate", "Shipping"):
        cell.fill = input_fill
ws.cell(row=summary + 4, column=6).font = Font(bold=True, size=12)

notes = summary
ws.cell(row=notes, column=1, value="Notes / special instructions").font = Font(bold=True)
ws.merge_cells(start_row=notes + 1, start_column=1, end_row=notes + 3, end_column=3)
ws.cell(row=notes + 1, column=1).fill = input_fill
ws.cell(row=notes + 1, column=1).alignment = Alignment(vertical="top", wrap_text=True)

sig = summary + 7
ws.cell(row=sig, column=1, value="Approved by").font = Font(bold=True)
ws.cell(row=sig, column=2).border = Border(bottom=thin)
ws.cell(row=sig, column=5, value="Date").font = Font(bold=True)
ws.cell(row=sig, column=6).border = Border(bottom=thin)
ws.cell(row=sig + 2, column=1, value="Please quote the PO number on your invoice, packing slip and all correspondence.").font = Font(italic=True, size=9, color="6B7280")
ws.cell(row=sig + 3, column=1, value="Free template from sparkinventory.com/purchase-order-template/").font = Font(size=8, color="9CA3AF")

ws.print_area = f"A1:F{sig + 3}"
ws.page_setup.fitToWidth = 1
ws.page_setup.fitToHeight = 1
ws.sheet_properties.pageSetUpPr.fitToPage = True

how = wb.create_sheet("How to use")
how.column_dimensions["A"].width = 100
for i, text in enumerate([
    "How to use this purchase order template",
    "1. Replace 'Your Company Name' and the address with your own. Add a logo above row 1 if you like.",
    "2. Give every PO a new number that is never reused (for example PO-1001, PO-1002).",
    "3. Fill in the supplier, ship-to address, dates and terms in the shaded cells.",
    "4. Add one line per item: SKU, description, quantity, unit and unit cost. Line totals and the total calculate themselves.",
    "5. Delete the two example lines before you send it.",
    "6. Save as PDF (File > Save As or Print > Save as PDF) and email it to the supplier.",
    "Google Sheets: File > Import > Upload this file. The formulas carry over.",
    "Tired of working out quantities by hand? Spark Inventory drafts purchase orders from each item's forecast and lead time: sparkinventory.com",
], start=1):
    cell = how.cell(row=i, column=1, value=text)
    cell.alignment = Alignment(wrap_text=True)
    if i == 1:
        cell.font = Font(size=14, bold=True)

wb.properties.creator = "Spark Inventory"
wb.properties.title = "Purchase Order Template"
OUT.parent.mkdir(parents=True, exist_ok=True)
wb.save(OUT)
print(OUT)
