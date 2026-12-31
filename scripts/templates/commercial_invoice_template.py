"""Builds public/templates/commercial-invoice-template.xlsx, the free download on
/commercial-invoice-template/. Run: python3 scripts/templates/commercial_invoice_template.py
Requires openpyxl. The example rows are illustrative, not Spark data."""
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation

OUT = Path(__file__).resolve().parents[2] / "public" / "templates" / "commercial-invoice-template.xlsx"
LINE_ROWS = 15
MONEY = "#,##0.00"
# Keep in step with incoterms in src/content/commercialInvoice.ts.
INCOTERMS = ["EXW", "FCA", "FAS", "FOB", "CFR", "CIF", "CPT", "CIP", "DAP", "DPU", "DDP"]
REASONS = ["Sale", "Sample (no commercial value)", "Gift", "Repair and return", "Return of goods"]
thin = Side(style="thin", color="C9CED6")
box = Border(left=thin, right=thin, top=thin, bottom=thin)
head_fill = PatternFill("solid", fgColor="1F2937")
input_fill = PatternFill("solid", fgColor="F3F6FA")

wb = Workbook()
ws = wb.active
ws.title = "Commercial Invoice"
ws.sheet_view.showGridLines = False
for col, width in zip("ABCDEFGH", (36, 13, 16, 8, 12, 11, 12, 14)):
    ws.column_dimensions[col].width = width

ws["A1"] = "COMMERCIAL INVOICE"
ws["A1"].font = Font(size=20, bold=True)

meta = [("Invoice #", "CI-1001"), ("Date", None), ("Currency", "USD"), ("Incoterm", "FCA"), ("Named place", ""), ("Reason for export", REASONS[0]), ("Weight unit", "kg")]
for i, (label, value) in enumerate(meta, start=1):
    ws.cell(row=i, column=6, value=label).font = Font(bold=True)
    ws.merge_cells(start_row=i, start_column=7, end_row=i, end_column=8)
    cell = ws.cell(row=i, column=7, value=value)
    cell.fill = input_fill
    cell.border = box
ws["G2"].number_format = "yyyy-mm-dd"
for values, ref in ((INCOTERMS, "G4"), (REASONS, "G6"), (["kg", "lb"], "G7")):
    dv = DataValidation(type="list", formula1='"' + ",".join(values) + '"', allow_blank=True)
    ws.add_data_validation(dv)
    dv.add(ref)

parties_row = 9
for c, title in ((1, "EXPORTER (SHIPPER)"), (3, "IMPORTER (CONSIGNEE)"), (6, "SHIP TO (IF DIFFERENT)")):
    ws.cell(row=parties_row, column=c, value=title).font = Font(bold=True, color="FFFFFF")
for c in range(1, 9):
    ws.cell(row=parties_row, column=c).fill = head_fill
for offset, text in enumerate(["Name", "Street address", "City, State/Province, Postal code, Country", "Phone / email", "Tax or customs ID (EIN, EORI, ...)"], start=1):
    r = parties_row + offset
    for start, end in ((1, 2), (3, 5), (6, 8)):
        ws.cell(row=r, column=start, value=text).fill = input_fill
        ws.merge_cells(start_row=r, start_column=start, end_row=r, end_column=end)

header_row = parties_row + 7
for c, title in enumerate(["Description of goods", "HS code", "Country of origin", "Qty", "Unit value", "Unit net wt.", "Line net wt.", "Line value"], start=1):
    cell = ws.cell(row=header_row, column=c, value=title)
    cell.font = Font(bold=True, color="FFFFFF")
    cell.fill = head_fill
    cell.alignment = Alignment(horizontal="center", wrap_text=True)
    cell.border = box

examples = [
    ("Men's cotton T-shirts, knitted (example)", "6109.10", "United States", 120, 4.25, 0.35),
    ("Stainless steel water bottles, 750 ml (example)", "7323.93", "United States", 40, 12.5, 1.2),
]
first = header_row + 1
last = header_row + LINE_ROWS
for r in range(first, last + 1):
    values = examples[r - first] if r - first < len(examples) else (None,) * 6
    for c, value in enumerate(values, start=1):
        cell = ws.cell(row=r, column=c, value=value)
        cell.border = box
        cell.fill = input_fill
    ws.cell(row=r, column=2).number_format = "@"
    ws.cell(row=r, column=5).number_format = MONEY
    weight = ws.cell(row=r, column=7, value=f'=IF(OR(D{r}="",F{r}=""),"",ROUND(D{r}*F{r},2))')
    weight.border = box
    value = ws.cell(row=r, column=8, value=f'=IF(OR(D{r}="",E{r}=""),"",ROUND(D{r}*E{r},2))')
    value.border = box
    value.number_format = MONEY

tot = last + 1
left = [
    ("Number of packages", None, True, "0"),
    ("Total units", f"=SUM(D{first}:D{last})", False, "0"),
    ("Total net weight", f'=SUM(G{first}:G{last})&" "&G7', False, None),
    ("Total gross weight", None, True, None),
]
for i, (label, value, is_input, fmt) in enumerate(left):
    r = tot + i
    ws.cell(row=r, column=1, value=label).font = Font(bold=True)
    cell = ws.cell(row=r, column=2, value=value)
    cell.border = box
    if is_input:
        cell.fill = input_fill
    if fmt:
        cell.number_format = fmt

right = [
    ("Goods value", f"=SUM(H{first}:H{last})", False),
    ("Freight", 0, True),
    ("Insurance", 0, True),
    ("Other charges", 0, True),
    ("INVOICE TOTAL", f"=SUM(H{tot}:H{tot + 3})", False),
]
for i, (label, value, is_input) in enumerate(right):
    r = tot + i
    lab = ws.cell(row=r, column=6, value=label)
    lab.font = Font(bold=True)
    lab.alignment = Alignment(horizontal="right")
    ws.merge_cells(start_row=r, start_column=6, end_row=r, end_column=7)
    cell = ws.cell(row=r, column=8, value=value)
    cell.border = box
    cell.number_format = MONEY
    if is_input:
        cell.fill = input_fill
    if label == "INVOICE TOTAL":
        cell.font = Font(bold=True)
ws.cell(row=tot + 4, column=5, value="=G3").alignment = Alignment(horizontal="right")

decl = tot + 6
ws.cell(row=decl, column=1, value="I declare that the information on this invoice is true and correct, and that the goods originate in the countries shown.").font = Font(italic=True, size=9, color="4B5563")
ws.cell(row=decl + 2, column=1, value="Name, title and signature: ______________________________").font = Font(size=10)
ws.cell(row=decl + 2, column=6, value="Date: ____________").font = Font(size=10)
foot = decl + 4
ws.cell(row=foot, column=1, value="Free template from sparkinventory.com/commercial-invoice-template/").font = Font(size=8, color="9CA3AF")

ws.print_area = f"A1:H{foot}"
ws.page_setup.orientation = "landscape"
ws.page_setup.fitToWidth = 1
ws.page_setup.fitToHeight = 1
ws.sheet_properties.pageSetUpPr.fitToPage = True

how = wb.create_sheet("How to use")
how.column_dimensions["A"].width = 100
for i, text in enumerate([
    "How to use this commercial invoice template",
    "1. Fill in the invoice number and date, the currency, the Incoterm agreed in the sale with its named place, the reason for export and the weight unit.",
    "2. Add the exporter and importer, with tax or customs IDs, and the ship-to address if it differs from the importer.",
    "3. Add one line per product: a plain description, the HS or HTS code, the country where it was made, quantity, unit value and net weight per unit. Line weights and values calculate themselves.",
    "4. Enter the number of packages, gross weight, and any freight, insurance or other charges. The invoice total calculates itself.",
    "5. Delete the two example lines. Their HS codes are examples: check each code in your tariff (hts.usitc.gov in the US) or with your customs broker.",
    "6. Sign the declaration, print the copies your carrier asks for, and keep the numbers in step with the packing list.",
    "Google Sheets: File > Import > Upload this file. The formulas carry over.",
    "Spark Inventory records each package's weight, contents and tracking as you pack and ship: sparkinventory.com",
], start=1):
    cell = how.cell(row=i, column=1, value=text)
    cell.alignment = Alignment(wrap_text=True)
    if i == 1:
        cell.font = Font(size=14, bold=True)

wb.properties.creator = "Spark Inventory"
wb.properties.title = "Commercial Invoice Template"
OUT.parent.mkdir(parents=True, exist_ok=True)
wb.save(OUT)
print(OUT)
