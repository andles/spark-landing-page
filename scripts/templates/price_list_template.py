"""Builds public/templates/price-list-template.xlsx, the free download on
/price-list-template/. Run: python3 scripts/templates/price_list_template.py
Requires openpyxl. The example rows are illustrative, not Spark data."""
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side

OUT = Path(__file__).resolve().parents[2] / "public" / "templates" / "price-list-template.xlsx"
LINE_ROWS = 30
thin = Side(style="thin", color="C9CED6")
box = Border(left=thin, right=thin, top=thin, bottom=thin)
head_fill = PatternFill("solid", fgColor="1F2937")
input_fill = PatternFill("solid", fgColor="F3F6FA")
money = '"$"#,##0.00'

wb = Workbook()
ws = wb.active
ws.title = "Price List"
ws.sheet_view.showGridLines = False
for col, width in zip("ABCDEF", (16, 40, 14, 14, 14, 16)):
    ws.column_dimensions[col].width = width

ws["A1"] = "PRICE LIST"
ws["A1"].font = Font(size=20, bold=True)
ws["A2"] = "Your Company Name"
ws["A2"].font = Font(size=12, bold=True)
ws["A3"] = "Address, phone, email"

meta = [("Prepared for", "All customers"), ("Currency", "USD"), ("Valid from", ""), ("Valid until", ""), ("Customer discount %", 0), ("Break quantity", 100), ("Break discount %", 5)]
for i, (label, value) in enumerate(meta, start=1):
    ws.cell(row=i, column=4, value=label).font = Font(bold=True)
    cell = ws.cell(row=i, column=6, value=value)
    ws.merge_cells(start_row=i, start_column=4, end_row=i, end_column=5)
    cell.fill = input_fill
    cell.border = box

header_row = 9
heads = ["SKU", "Description", "Unit", "List price", "Your price", "Price at break qty"]
for c, title in enumerate(heads, start=1):
    cell = ws.cell(row=header_row, column=c, value=title)
    cell.font = Font(bold=True, color="FFFFFF")
    cell.fill = head_fill
    cell.alignment = Alignment(horizontal="center", wrap_text=True)
    cell.border = box

examples = [("TEE-BLK-M", "Cotton tee, black, medium (example)", "each", 18), ("MUG-12", "Ceramic mug, 12 oz (example)", "case of 6", 42.5)]
first = header_row + 1
last = header_row + LINE_ROWS
for r in range(first, last + 1):
    values = examples[r - first] if r - first < len(examples) else (None,) * 4
    for c, value in enumerate(values, start=1):
        cell = ws.cell(row=r, column=c, value=value)
        cell.border = box
        cell.fill = input_fill
        if c == 4:
            cell.number_format = money
    net = ws.cell(row=r, column=5, value=f'=IF(D{r}="","",ROUND(D{r}*(1-N($F$5)/100),2))')
    brk = ws.cell(row=r, column=6, value=f'=IF(D{r}="","",ROUND(E{r}*(1-N($F$7)/100),2))')
    for cell in (net, brk):
        cell.number_format = money
        cell.border = box

foot = last + 2
for i, text in enumerate([
    "Terms: payment due 30 days from invoice. Minimum order: ______. Prices exclude tax and shipping.",
    "Your price = list price less your customer discount. Price at break qty applies to lines at or above the break quantity.",
]):
    ws.cell(row=foot + i, column=1, value=text).font = Font(italic=True, size=9, color="6B7280")
ws.cell(row=foot + 2, column=1, value="Free template from sparkinventory.com/price-list-template/").font = Font(size=8, color="9CA3AF")

ws.print_area = f"A1:F{foot + 2}"
ws.print_title_rows = f"{header_row}:{header_row}"
ws.page_setup.orientation = "portrait"
ws.page_setup.fitToWidth = 1
ws.page_setup.fitToHeight = 0
ws.sheet_properties.pageSetUpPr.fitToPage = True

how = wb.create_sheet("How to use")
how.column_dimensions["A"].width = 100
for i, text in enumerate([
    "How to use this price list template",
    "1. Replace 'Your Company Name' and the contact line with your own.",
    "2. Set who the list is for, the currency and the dates it is valid.",
    "3. Enter a customer discount % for this list (0 for your standard list), and an optional break quantity and break discount.",
    "4. Add one row per product: SKU, description, unit of sale and list price. Your price and the break price calculate themselves.",
    "5. Save a copy per customer group (for example Standard, Distributor, Key account) and send it as a PDF.",
    "6. Delete the two example rows before you use it.",
    "Google Sheets: File > Import > Upload this file. The formulas carry over.",
    "Spark Inventory keeps customer price lists with dates and volume tiers: sparkinventory.com",
], start=1):
    cell = how.cell(row=i, column=1, value=text)
    cell.alignment = Alignment(wrap_text=True)
    if i == 1:
        cell.font = Font(size=14, bold=True)

wb.properties.creator = "Spark Inventory"
wb.properties.title = "Price List Template"
OUT.parent.mkdir(parents=True, exist_ok=True)
wb.save(OUT)
print(OUT)
