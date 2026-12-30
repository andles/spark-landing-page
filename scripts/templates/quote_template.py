"""Builds public/templates/quote-template.xlsx, the free download on
/quote-template/. Run: python3 scripts/templates/quote_template.py
Requires openpyxl. The example rows are illustrative, not Spark data."""
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side

OUT = Path(__file__).resolve().parents[2] / "public" / "templates" / "quote-template.xlsx"
LINE_ROWS = 15
MONEY = '"$"#,##0.00'
thin = Side(style="thin", color="C9CED6")
box = Border(left=thin, right=thin, top=thin, bottom=thin)
head_fill = PatternFill("solid", fgColor="1F2937")
input_fill = PatternFill("solid", fgColor="F3F6FA")

wb = Workbook()
ws = wb.active
ws.title = "Quote"
ws.sheet_view.showGridLines = False
for col, width in zip("ABCDEF", (14, 38, 8, 13, 10, 16)):
    ws.column_dimensions[col].width = width

ws["A1"] = "QUOTE"
ws["A1"].font = Font(size=20, bold=True)
ws["A2"] = "Your Company Name"
ws["A2"].font = Font(size=12, bold=True)
ws["A3"] = "Street address, City, State ZIP"
ws["A4"] = "Phone / email"

meta = [("Quote #", "Q-1001"), ("Date", None), ("Valid for (days)", 30), ("Valid until", '=IF(F2="","",F2+F3)'), ("Customer ref", ""), ("Payment terms", "Net 30"), ("Lead time", "")]
for i, (label, value) in enumerate(meta, start=1):
    ws.cell(row=i, column=4, value=label).font = Font(bold=True)
    cell = ws.cell(row=i, column=6, value=value)
    cell.border = box
    if label != "Valid until":
        cell.fill = input_fill
for ref in ("F2", "F4"):
    ws[ref].number_format = "yyyy-mm-dd"
ws["F4"].font = Font(bold=True)

ws.cell(row=9, column=1, value="QUOTE FOR").font = Font(bold=True, color="FFFFFF")
for c in range(1, 7):
    ws.cell(row=9, column=c).fill = head_fill
for offset, text in enumerate(["Customer name", "Street address", "City, State ZIP", "Phone / email"], start=1):
    r = 9 + offset
    ws.cell(row=r, column=1, value=text).fill = input_fill
    ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=3)

header_row = 15
for c, title in enumerate(["SKU", "Description", "Qty", "Unit price", "Disc. %", "Amount"], start=1):
    cell = ws.cell(row=header_row, column=c, value=title)
    cell.font = Font(bold=True, color="FFFFFF")
    cell.fill = head_fill
    cell.alignment = Alignment(horizontal="center")
    cell.border = box

examples = [("MUG-12", "Ceramic mug, 12 oz (example)", 24, 6.5, 0.10), ("CAR-1L", "Glass carafe, 1 L (example)", 6, 18, None)]
first = header_row + 1
last = header_row + LINE_ROWS
for r in range(first, last + 1):
    values = examples[r - first] if r - first < len(examples) else (None,) * 5
    for c, value in enumerate(values, start=1):
        cell = ws.cell(row=r, column=c, value=value)
        cell.border = box
        cell.fill = input_fill
    ws.cell(row=r, column=4).number_format = MONEY
    ws.cell(row=r, column=5).number_format = "0%"
    line_total = ws.cell(row=r, column=6, value=f'=IF(OR(C{r}="",D{r}=""),"",ROUND(C{r}*D{r}*(1-MIN(MAX(N(E{r}),0),1)),2))')
    line_total.border = box
    line_total.number_format = MONEY

sub = last + 1
rows = [
    ("List price", f"=ROUND(SUMPRODUCT(C{first}:C{last},D{first}:D{last}),2)", False),
    ("Discounts", f"=F{sub}-F{sub + 2}", False),
    ("Subtotal", f"=SUM(F{first}:F{last})", False),
    ("Tax rate", 0, True),
    ("Tax", f"=ROUND(F{sub + 2}*F{sub + 3},2)", False),
    ("Shipping", 0, True),
    ("TOTAL", f"=F{sub + 2}+F{sub + 4}+F{sub + 5}", False),
]
for i, (label, value, is_input) in enumerate(rows):
    r = sub + i
    lab = ws.cell(row=r, column=2, value=label)
    lab.font = Font(bold=True)
    lab.alignment = Alignment(horizontal="right")
    ws.merge_cells(start_row=r, start_column=2, end_row=r, end_column=5)
    cell = ws.cell(row=r, column=6, value=value)
    cell.border = box
    cell.number_format = "0.00%" if label.startswith("Tax rate") else MONEY
    if is_input:
        cell.fill = input_fill
    if label == "TOTAL":
        cell.font = Font(bold=True)

notes = sub + len(rows) + 1
ws.cell(row=notes, column=1, value="Notes (what is included, anything excluded, how to accept)").font = Font(bold=True)
ws.merge_cells(start_row=notes + 1, start_column=1, end_row=notes + 2, end_column=6)
ws.cell(row=notes + 1, column=1).fill = input_fill
ws.cell(row=notes + 1, column=1).alignment = Alignment(vertical="top", wrap_text=True)

sign = notes + 4
ws.cell(row=sign, column=1, value="Prices are valid until the date above. To accept, sign below or send a purchase order quoting the quote number.").font = Font(italic=True, size=9, color="6B7280")
ws.cell(row=sign + 2, column=1, value="Accepted by (name and signature): ______________________________").font = Font(size=10)
ws.cell(row=sign + 2, column=5, value="Date: ____________").font = Font(size=10)
foot = sign + 4
ws.cell(row=foot, column=1, value="Free template from sparkinventory.com/quote-template/").font = Font(size=8, color="9CA3AF")

ws.print_area = f"A1:F{foot}"
ws.page_setup.fitToWidth = 1
ws.page_setup.fitToHeight = 1
ws.sheet_properties.pageSetUpPr.fitToPage = True

how = wb.create_sheet("How to use")
how.column_dimensions["A"].width = 100
for i, text in enumerate([
    "How to use this quote template",
    "1. Replace 'Your Company Name' and the address with your own.",
    "2. Number each quote on its own series (Q-1001, Q-1002), enter the date and how many days the prices hold. The valid-until date calculates itself.",
    "3. Add the customer, their reference, your payment terms and the lead time.",
    "4. Add one line per item with its quantity, unit price and any discount. Line amounts, discounts, tax and the total calculate themselves.",
    "5. Enter your tax rate and the shipping charge (say in the notes if shipping is an estimate).",
    "6. Delete the two example lines, save as PDF and send. When the customer accepts, turn the quote into a sales order or invoice.",
    "Google Sheets: File > Import > Upload this file. The formulas carry over.",
    "Spark Inventory prices quotes from each customer's price book and converts an accepted quote into a sales order or invoice: sparkinventory.com",
], start=1):
    cell = how.cell(row=i, column=1, value=text)
    cell.alignment = Alignment(wrap_text=True)
    if i == 1:
        cell.font = Font(size=14, bold=True)

wb.properties.creator = "Spark Inventory"
wb.properties.title = "Quote Template"
OUT.parent.mkdir(parents=True, exist_ok=True)
wb.save(OUT)
print(OUT)
