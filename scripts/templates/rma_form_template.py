"""Builds public/templates/rma-form-template.xlsx, the free download on
/rma-form/. Run: python3 scripts/templates/rma_form_template.py
Requires openpyxl. The example rows are illustrative, not Spark data."""
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation

OUT = Path(__file__).resolve().parents[2] / "public" / "templates" / "rma-form-template.xlsx"
LINE_ROWS = 15
MONEY = '"$"#,##0.00'
# Keep in step with returnReasons in src/content/rmaForm.ts.
SELLER_FAULT = ["Damaged in transit", "Defective", "Wrong item sent", "Not as described"]
BUYER_REASONS = ["No longer needed", "Ordered by mistake"]
thin = Side(style="thin", color="C9CED6")
box = Border(left=thin, right=thin, top=thin, bottom=thin)
head_fill = PatternFill("solid", fgColor="1F2937")
input_fill = PatternFill("solid", fgColor="F3F6FA")

wb = Workbook()
ws = wb.active
ws.title = "RMA Form"
ws.sheet_view.showGridLines = False
for col, width in zip("ABCDEFG", (14, 34, 22, 8, 13, 14, 10)):
    ws.column_dimensions[col].width = width

ws["A1"] = "RETURN AUTHORIZATION (RMA)"
ws["A1"].font = Font(size=18, bold=True)
ws["A2"] = "Your Company Name"
ws["A2"].font = Font(size=12, bold=True)
ws["A3"] = "Returns address, City, State ZIP"
ws["A4"] = "Phone / email"

meta = [("RMA #", "RMA-1001"), ("Request date", ""), ("Original order #", ""), ("Order date", ""), ("Resolution", "Refund")]
for i, (label, value) in enumerate(meta, start=1):
    ws.cell(row=i, column=5, value=label).font = Font(bold=True)
    cell = ws.cell(row=i, column=6, value=value)
    cell.fill = input_fill
    cell.border = box
resolution = DataValidation(type="list", formula1='"Refund,Replacement,Store credit,Repair"', allow_blank=True)
ws.add_data_validation(resolution)
resolution.add("F5")

ws.cell(row=7, column=1, value="CUSTOMER").font = Font(bold=True, color="FFFFFF")
ws.cell(row=7, column=4, value="SHIP THE RETURN TO").font = Font(bold=True, color="FFFFFF")
for c in range(1, 8):
    ws.cell(row=7, column=c).fill = head_fill
for offset, (left, right) in enumerate([("Customer name", "Your returns address"), ("Street address", "Street address"), ("City, State ZIP", "City, State ZIP"), ("Contact email / phone", "")], start=1):
    r = 7 + offset
    ws.cell(row=r, column=1, value=left).fill = input_fill
    ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=3)
    ws.cell(row=r, column=4, value=right).fill = input_fill
    ws.merge_cells(start_row=r, start_column=4, end_row=r, end_column=7)

header_row = 13
for c, title in enumerate(["SKU", "Description", "Reason", "Qty", "Unit price", "Value", "Fee?"], start=1):
    cell = ws.cell(row=header_row, column=c, value=title)
    cell.font = Font(bold=True, color="FFFFFF")
    cell.fill = head_fill
    cell.alignment = Alignment(horizontal="center")
    cell.border = box

reasons = DataValidation(type="list", formula1='"' + ",".join(SELLER_FAULT + BUYER_REASONS) + '"', allow_blank=True)
ws.add_data_validation(reasons)
examples = [("MUG-12", "Ceramic mug, 12 oz (example)", "Damaged in transit", 2, 6.5), ("CAR-1L", "Glass carafe, 1 L (example)", "No longer needed", 1, 18)]
first = header_row + 1
last = header_row + LINE_ROWS
buyer_test = ",".join(f'C{{r}}="{reason}"' for reason in BUYER_REASONS)
for r in range(first, last + 1):
    values = examples[r - first] if r - first < len(examples) else (None,) * 5
    for c, value in enumerate(values, start=1):
        cell = ws.cell(row=r, column=c, value=value)
        cell.border = box
        cell.fill = input_fill
    reasons.add(f"C{r}")
    ws.cell(row=r, column=5).number_format = MONEY
    value = ws.cell(row=r, column=6, value=f'=IF(OR(D{r}="",E{r}=""),"",ROUND(D{r}*E{r},2))')
    value.border = box
    value.number_format = MONEY
    fee = ws.cell(row=r, column=7, value=f'=IF(C{r}="","",IF(OR({buyer_test.format(r=r)}),"Yes","No"))')
    fee.border = box
    fee.alignment = Alignment(horizontal="center")

sub = last + 1
rows = [
    ("Return value", f"=SUM(F{first}:F{last})", False),
    ("Restocking fee %", 0.15, True),
    ("Restocking fee", f'=ROUND(SUMIF(G{first}:G{last},"Yes",F{first}:F{last})*F{sub + 1},2)', False),
    ("CREDIT DUE", f"=F{sub}-F{sub + 2}", False),
]
for i, (label, value, is_input) in enumerate(rows):
    r = sub + i
    lab = ws.cell(row=r, column=5, value=label)
    lab.font = Font(bold=True)
    lab.alignment = Alignment(horizontal="right")
    cell = ws.cell(row=r, column=6, value=value)
    cell.border = box
    cell.number_format = "0.00%" if label == "Restocking fee %" else MONEY
    if is_input:
        cell.fill = input_fill
    if label == "CREDIT DUE":
        cell.font = Font(bold=True)

notes = sub + len(rows) + 1
ws.cell(row=notes, column=1, value="Notes (return window, packing instructions, photos asked for)").font = Font(bold=True)
ws.merge_cells(start_row=notes + 1, start_column=1, end_row=notes + 2, end_column=7)
ws.cell(row=notes + 1, column=1).fill = input_fill
ws.cell(row=notes + 1, column=1).alignment = Alignment(vertical="top", wrap_text=True)

sign = notes + 4
ws.cell(row=sign, column=1, value="Received by / date: ____________________")
ws.cell(row=sign, column=4, value="Inspected by / condition: ____________________")
foot = sign + 2
ws.cell(row=foot, column=1, value="Write the RMA number on the outside of the box. The credit is issued once the goods arrive and pass inspection. The restocking fee applies only to items returned as no longer needed or ordered by mistake.").font = Font(italic=True, size=9, color="6B7280")
ws.cell(row=foot + 1, column=1, value="Free template from sparkinventory.com/rma-form/").font = Font(size=8, color="9CA3AF")

ws.print_area = f"A1:G{foot + 1}"
ws.page_setup.fitToWidth = 1
ws.page_setup.fitToHeight = 1
ws.sheet_properties.pageSetUpPr.fitToPage = True

how = wb.create_sheet("How to use")
how.column_dimensions["A"].width = 100
for i, text in enumerate([
    "How to use this RMA form template",
    "1. Replace 'Your Company Name' and the returns address with your own.",
    "2. Give each return its own RMA number, and fill in the request date, the original order number and date, and the resolution (refund, replacement, store credit or repair).",
    "3. Add the customer's details and where they should ship the return.",
    "4. Add one line per item coming back: SKU, description, reason (pick from the list), quantity and the unit price it was sold at.",
    "5. Set your restocking fee. It only applies to lines returned as 'No longer needed' or 'Ordered by mistake', never to damaged, defective, wrong or misdescribed items. The credit due calculates itself.",
    "6. Delete the two example lines, send the form to the customer, and ask them to write the RMA number on the box. When the goods arrive, inspect them and issue the refund, replacement or credit memo.",
    "Google Sheets: File > Import > Upload this file. The formulas and reason lists carry over.",
    "Spark Inventory opens returns against the shipped order, puts sellable units back in stock and raises the credit note: sparkinventory.com",
], start=1):
    cell = how.cell(row=i, column=1, value=text)
    cell.alignment = Alignment(wrap_text=True)
    if i == 1:
        cell.font = Font(size=14, bold=True)

wb.properties.creator = "Spark Inventory"
wb.properties.title = "RMA Form Template"
OUT.parent.mkdir(parents=True, exist_ok=True)
wb.save(OUT)
print(OUT)
