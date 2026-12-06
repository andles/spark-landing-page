"""Builds public/templates/sales-order-template.xlsx, the free download on
/sales-order-template/. Run: python3 scripts/templates/sales_order_template.py
Requires openpyxl. The example rows are illustrative, not Spark data."""
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side

OUT = Path(__file__).resolve().parents[2] / "public" / "templates" / "sales-order-template.xlsx"
LINE_ROWS = 18
MONEY = '"$"#,##0.00'
thin = Side(style="thin", color="C9CED6")
box = Border(left=thin, right=thin, top=thin, bottom=thin)
head_fill = PatternFill("solid", fgColor="1F2937")
input_fill = PatternFill("solid", fgColor="F3F6FA")

wb = Workbook()
ws = wb.active
ws.title = "Sales Order"
ws.sheet_view.showGridLines = False
for col, width in zip("ABCDEF", (18, 40, 10, 14, 16, 4)):
    ws.column_dimensions[col].width = width

ws["A1"] = "SALES ORDER"
ws["A1"].font = Font(size=20, bold=True)
ws["A2"] = "Your Company Name"
ws["A2"].font = Font(size=12, bold=True)
ws["A3"] = "Street address, City, State ZIP"
ws["A4"] = "Phone / email"

meta = [("Sales order #", "SO-1001"), ("Order date", ""), ("Ship by", ""), ("Customer PO #", ""), ("Payment terms", "Net 30"), ("Ship via", "")]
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


block(8, 1, "BILL TO", ["Customer name", "Street address", "City, State ZIP", "Phone / email"], 2)
block(8, 4, "SHIP TO", ["Same as bill to, or delivery name", "Street address", "City, State ZIP", ""], 2)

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
    ("Sales tax rate", 0, True),
    ("Sales tax", f"=ROUND(E{sub}*E{sub + 1},2)", False),
    ("Shipping", 0, True),
    ("TOTAL", f"=E{sub}+E{sub + 2}+E{sub + 3}", False),
]
for i, (label, value, is_input) in enumerate(rows):
    r = sub + i
    lab = ws.cell(row=r, column=4, value=label)
    lab.font = Font(bold=True)
    lab.alignment = Alignment(horizontal="right")
    cell = ws.cell(row=r, column=5, value=value)
    cell.border = box
    cell.number_format = "0.00%" if label == "Sales tax rate" else MONEY
    if is_input:
        cell.fill = input_fill
    if label == "TOTAL":
        cell.font = Font(bold=True)

notes = sub + len(rows) + 1
ws.cell(row=notes, column=1, value="Notes and terms of sale").font = Font(bold=True)
ws.merge_cells(start_row=notes + 1, start_column=1, end_row=notes + 3, end_column=5)
ws.cell(row=notes + 1, column=1).fill = input_fill
ws.cell(row=notes + 1, column=1).alignment = Alignment(vertical="top", wrap_text=True)

foot = notes + 5
ws.cell(row=foot, column=1, value="This sales order confirms the items and prices above. An invoice will follow when the order ships.").font = Font(italic=True, size=9, color="6B7280")
ws.cell(row=foot + 1, column=1, value="Free template from sparkinventory.com/sales-order-template/").font = Font(size=8, color="9CA3AF")

ws.print_area = f"A1:E{foot + 1}"
ws.page_setup.fitToWidth = 1
ws.page_setup.fitToHeight = 1
ws.sheet_properties.pageSetUpPr.fitToPage = True

how = wb.create_sheet("How to use")
how.column_dimensions["A"].width = 100
for i, text in enumerate([
    "How to use this sales order template",
    "1. Replace 'Your Company Name' and the address with your own. Add a logo above row 1 if you like.",
    "2. Fill in the sales order number, dates, the customer's PO number, payment terms and shipping method.",
    "3. Add the bill-to and ship-to addresses.",
    "4. Add one line per item: SKU, description, quantity and unit price. Amounts, the subtotal, tax and total calculate themselves.",
    "5. Enter your sales tax rate (for example 8%) and any shipping charge below the lines.",
    "6. Delete the two example lines before you send it. When the order ships, send an invoice for what was delivered.",
    "Google Sheets: File > Import > Upload this file. The formulas carry over.",
    "Spark Inventory turns quotes into sales orders and invoices without retyping: sparkinventory.com",
], start=1):
    cell = how.cell(row=i, column=1, value=text)
    cell.alignment = Alignment(wrap_text=True)
    if i == 1:
        cell.font = Font(size=14, bold=True)

wb.properties.creator = "Spark Inventory"
wb.properties.title = "Sales Order Template"
OUT.parent.mkdir(parents=True, exist_ok=True)
wb.save(OUT)
print(OUT)
