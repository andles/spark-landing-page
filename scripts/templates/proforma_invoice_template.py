"""Builds public/templates/proforma-invoice-template.xlsx, the free download on
/proforma-invoice-template/. Run: python3 scripts/templates/proforma_invoice_template.py
Requires openpyxl. The example rows are illustrative, not Spark data."""
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side

OUT = Path(__file__).resolve().parents[2] / "public" / "templates" / "proforma-invoice-template.xlsx"
LINE_ROWS = 18
MONEY = '"$"#,##0.00'
thin = Side(style="thin", color="C9CED6")
box = Border(left=thin, right=thin, top=thin, bottom=thin)
head_fill = PatternFill("solid", fgColor="1F2937")
input_fill = PatternFill("solid", fgColor="F3F6FA")

wb = Workbook()
ws = wb.active
ws.title = "Proforma Invoice"
ws.sheet_view.showGridLines = False
for col, width in zip("ABCDEF", (18, 40, 10, 14, 16, 4)):
    ws.column_dimensions[col].width = width

ws["A1"] = "PROFORMA INVOICE"
ws["A1"].font = Font(size=20, bold=True)
ws["A2"] = "Your Company Name"
ws["A2"].font = Font(size=12, bold=True)
ws["A3"] = "Street address, City, State ZIP"
ws["A4"] = "Phone / email"

meta = [("Proforma #", "PF-1001"), ("Issue date", ""), ("Valid until", ""), ("Customer ref", ""), ("Payment terms", "Balance before shipment"), ("Delivery terms", "")]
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


block(8, 1, "BUYER", ["Customer name", "Street address", "City, State ZIP", "Phone / email"], 2)
block(8, 4, "SHIP TO", ["Same as buyer, or delivery name", "Street address", "City, State ZIP", ""], 2)

header_row = 14
for c, title in enumerate(["SKU", "Description", "Qty", "Unit price", "Amount"], start=1):
    cell = ws.cell(row=header_row, column=c, value=title)
    cell.font = Font(bold=True, color="FFFFFF")
    cell.fill = head_fill
    cell.alignment = Alignment(horizontal="center")
    cell.border = box

examples = [("MUG-12", "Ceramic mug, 12 oz (example)", 24, 6.5), ("CAR-1L", "Glass carafe, 1 L (example)", 6, 18)]
first = header_row + 1
last = header_row + LINE_ROWS
for r in range(first, last + 1):
    values = examples[r - first] if r - first < len(examples) else (None, None, None, None)
    for c, value in enumerate(values, start=1):
        cell = ws.cell(row=r, column=c, value=value)
        cell.border = box
        cell.fill = input_fill
    ws.cell(row=r, column=4).number_format = MONEY
    amount = ws.cell(row=r, column=5, value=f'=IF(OR(C{r}="",D{r}=""),"",ROUND(C{r}*D{r},2))')
    amount.border = box
    amount.number_format = MONEY

sub = last + 1
rows = [
    ("Subtotal", f"=SUM(E{first}:E{last})", False),
    ("Tax rate", 0, True),
    ("Tax", f"=ROUND(E{sub}*E{sub + 1},2)", False),
    ("Shipping", 0, True),
    ("TOTAL", f"=E{sub}+E{sub + 2}+E{sub + 3}", False),
    ("Deposit %", 0.3, True),
    ("Deposit due", f"=ROUND(E{sub + 4}*E{sub + 5},2)", False),
    ("Balance", f"=E{sub + 4}-E{sub + 6}", False),
]
for i, (label, value, is_input) in enumerate(rows):
    r = sub + i
    lab = ws.cell(row=r, column=4, value=label)
    lab.font = Font(bold=True)
    lab.alignment = Alignment(horizontal="right")
    cell = ws.cell(row=r, column=5, value=value)
    cell.border = box
    cell.number_format = "0.00%" if label in ("Tax rate", "Deposit %") else MONEY
    if is_input:
        cell.fill = input_fill
    if label == "TOTAL":
        cell.font = Font(bold=True)

notes = sub + len(rows) + 1
ws.cell(row=notes, column=1, value="Notes (bank details, country of origin, weights, lead time)").font = Font(bold=True)
ws.merge_cells(start_row=notes + 1, start_column=1, end_row=notes + 3, end_column=5)
ws.cell(row=notes + 1, column=1).fill = input_fill
ws.cell(row=notes + 1, column=1).alignment = Alignment(vertical="top", wrap_text=True)

foot = notes + 5
ws.cell(row=foot, column=1, value="This is a proforma invoice, not a demand for payment. Prices are valid until the date above. A final invoice will be issued when the goods ship.").font = Font(italic=True, size=9, color="6B7280")
ws.cell(row=foot + 1, column=1, value="Free template from sparkinventory.com/proforma-invoice-template/").font = Font(size=8, color="9CA3AF")

ws.print_area = f"A1:E{foot + 1}"
ws.page_setup.fitToWidth = 1
ws.page_setup.fitToHeight = 1
ws.sheet_properties.pageSetUpPr.fitToPage = True

how = wb.create_sheet("How to use")
how.column_dimensions["A"].width = 100
for i, text in enumerate([
    "How to use this proforma invoice template",
    "1. Replace 'Your Company Name' and the address with your own. Add a logo above row 1 if you like.",
    "2. Fill in the proforma number, issue date, valid-until date, the customer's reference, payment terms and delivery terms (for exports, the Incoterm such as FOB or DDP).",
    "3. Add the buyer and ship-to addresses.",
    "4. Add one line per item: SKU, description, quantity and unit price. Amounts, the subtotal, tax and total calculate themselves.",
    "5. Enter any tax rate and shipping charge below the lines, and the deposit you want up front (for example 30%). The deposit and balance calculate themselves.",
    "6. Delete the two example lines before you send it. When the buyer accepts and the goods ship, send a final invoice and record the deposit against it.",
    "Google Sheets: File > Import > Upload this file. The formulas carry over.",
    "Spark Inventory prices quotes from each customer's price list and converts them into sales orders or invoices: sparkinventory.com",
], start=1):
    cell = how.cell(row=i, column=1, value=text)
    cell.alignment = Alignment(wrap_text=True)
    if i == 1:
        cell.font = Font(size=14, bold=True)

wb.properties.creator = "Spark Inventory"
wb.properties.title = "Proforma Invoice Template"
OUT.parent.mkdir(parents=True, exist_ok=True)
wb.save(OUT)
print(OUT)
