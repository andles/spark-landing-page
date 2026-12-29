"""Builds public/templates/credit-memo-template.xlsx, the free download on
/credit-memo-template/. Run: python3 scripts/templates/credit_memo_template.py
Requires openpyxl. The example rows are illustrative, not Spark data."""
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation

OUT = Path(__file__).resolve().parents[2] / "public" / "templates" / "credit-memo-template.xlsx"
LINE_ROWS = 15
MONEY = '"$"#,##0.00'
# Keep in step with creditMemoReasons in src/content/creditMemo.ts.
REASONS = ["Returned goods", "Damaged in transit", "Pricing error", "Short shipment", "Discount or allowance", "Billed twice"]
thin = Side(style="thin", color="C9CED6")
box = Border(left=thin, right=thin, top=thin, bottom=thin)
head_fill = PatternFill("solid", fgColor="1F2937")
input_fill = PatternFill("solid", fgColor="F3F6FA")

wb = Workbook()
ws = wb.active
ws.title = "Credit Memo"
ws.sheet_view.showGridLines = False
for col, width in zip("ABCDEF", (14, 38, 8, 13, 10, 16)):
    ws.column_dimensions[col].width = width

ws["A1"] = "CREDIT MEMO"
ws["A1"].font = Font(size=20, bold=True)
ws["A2"] = "Your Company Name"
ws["A2"].font = Font(size=12, bold=True)
ws["A3"] = "Street address, City, State ZIP"
ws["A4"] = "Phone / email"

meta = [("Credit memo #", "CM-1001"), ("Date", ""), ("Original invoice #", ""), ("Invoice date", ""), ("Reason", REASONS[0])]
for i, (label, value) in enumerate(meta, start=1):
    ws.cell(row=i, column=4, value=label).font = Font(bold=True)
    cell = ws.cell(row=i, column=6, value=value)
    cell.fill = input_fill
    cell.border = box
reason_list = DataValidation(type="list", formula1='"' + ",".join(REASONS) + '"', allow_blank=True)
ws.add_data_validation(reason_list)
reason_list.add("F5")

ws.cell(row=7, column=1, value="CREDIT TO").font = Font(bold=True, color="FFFFFF")
for c in range(1, 7):
    ws.cell(row=7, column=c).fill = head_fill
for offset, text in enumerate(["Customer name", "Street address", "City, State ZIP", "Phone / email"], start=1):
    r = 7 + offset
    ws.cell(row=r, column=1, value=text).fill = input_fill
    ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=3)

header_row = 13
for c, title in enumerate(["SKU", "Description", "Qty", "Unit price", "Disc. %", "Credit"], start=1):
    cell = ws.cell(row=header_row, column=c, value=title)
    cell.font = Font(bold=True, color="FFFFFF")
    cell.fill = head_fill
    cell.alignment = Alignment(horizontal="center")
    cell.border = box

examples = [("MUG-12", "Ceramic mug, 12 oz, returned (example)", 4, 6.5, None), ("CAR-1L", "Glass carafe, 1 L, damaged (example)", 1, 18, 0.10)]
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
    credit = ws.cell(row=r, column=6, value=f'=IF(OR(C{r}="",D{r}=""),"",ROUND(C{r}*D{r}*(1-MIN(MAX(N(E{r}),0),1)),2))')
    credit.border = box
    credit.number_format = MONEY

sub = last + 1
rows = [
    ("Subtotal", f"=SUM(F{first}:F{last})", False),
    ("Tax rate on the invoice", 0, True),
    ("Tax", f"=ROUND(F{sub}*F{sub + 1},2)", False),
    ("TOTAL CREDIT", f"=F{sub}+F{sub + 2}", False),
    ("Original invoice total (optional)", None, True),
    ("Balance after credit", f'=IF(F{sub + 4}="","",MAX(F{sub + 4}-F{sub + 3},0))', False),
    ("Credit beyond invoice", f'=IF(F{sub + 4}="","",MAX(F{sub + 3}-F{sub + 4},0))', False),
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
    if label == "TOTAL CREDIT":
        cell.font = Font(bold=True)

notes = sub + len(rows) + 1
ws.cell(row=notes, column=1, value="Notes (RMA number, how the credit is applied or refunded)").font = Font(bold=True)
ws.merge_cells(start_row=notes + 1, start_column=1, end_row=notes + 2, end_column=6)
ws.cell(row=notes + 1, column=1).fill = input_fill
ws.cell(row=notes + 1, column=1).alignment = Alignment(vertical="top", wrap_text=True)

foot = notes + 4
ws.cell(row=foot, column=1, value="This credit memo reduces the amount due on the invoice above. It is not a payment. Any credit beyond the invoice stays on account or is refunded.").font = Font(italic=True, size=9, color="6B7280")
ws.cell(row=foot + 1, column=1, value="Free template from sparkinventory.com/credit-memo-template/").font = Font(size=8, color="9CA3AF")

ws.print_area = f"A1:F{foot + 1}"
ws.page_setup.fitToWidth = 1
ws.page_setup.fitToHeight = 1
ws.sheet_properties.pageSetUpPr.fitToPage = True

how = wb.create_sheet("How to use")
how.column_dimensions["A"].width = 100
for i, text in enumerate([
    "How to use this credit memo template",
    "1. Replace 'Your Company Name' and the address with your own.",
    "2. Number each credit memo on its own series (CM-1001, CM-1002) and fill in the date, the original invoice number and date, and the reason.",
    "3. Add the customer you are crediting.",
    "4. Add one line per item or charge you are crediting, at the price and discount it was invoiced at. Credits, tax and the total calculate themselves.",
    "5. Enter the tax rate used on the original invoice. Optionally enter the invoice total to see the balance left to pay, or any credit beyond it.",
    "6. Delete the two example lines, send the memo to the customer and record it against the invoice in your accounting.",
    "Google Sheets: File > Import > Upload this file. The formulas carry over.",
    "Spark Inventory raises credit notes from received returns, priced as the lines were sold, and syncs them to your accounting: sparkinventory.com",
], start=1):
    cell = how.cell(row=i, column=1, value=text)
    cell.alignment = Alignment(wrap_text=True)
    if i == 1:
        cell.font = Font(size=14, bold=True)

wb.properties.creator = "Spark Inventory"
wb.properties.title = "Credit Memo Template"
OUT.parent.mkdir(parents=True, exist_ok=True)
wb.save(OUT)
print(OUT)
