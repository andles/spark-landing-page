"""Builds public/templates/purchase-requisition-template.xlsx, the free download
on /purchase-requisition-template/. Run:
python3 scripts/templates/purchase_requisition_template.py
Requires openpyxl. The example rows are illustrative, not Spark data."""
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side

OUT = Path(__file__).resolve().parents[2] / "public" / "templates" / "purchase-requisition-template.xlsx"
LINE_ROWS = 15
thin = Side(style="thin", color="C9CED6")
box = Border(left=thin, right=thin, top=thin, bottom=thin)
head_fill = PatternFill("solid", fgColor="1F2937")
input_fill = PatternFill("solid", fgColor="F3F6FA")
money = '"$"#,##0.00'

wb = Workbook()
ws = wb.active
ws.title = "Purchase Requisition"
ws.sheet_view.showGridLines = False
for col, width in zip("ABCDEF", (16, 38, 10, 14, 14, 24)):
    ws.column_dimensions[col].width = width

ws["A1"] = "PURCHASE REQUISITION"
ws["A1"].font = Font(size=20, bold=True)
ws["A2"] = "Your Company Name"
ws["A2"].font = Font(size=12, bold=True)

meta = [("Requisition no.", "REQ-0001"), ("Date", ""), ("Requested by", ""), ("Department", ""), ("Date needed", ""), ("Suggested supplier", "")]
for i, (label, value) in enumerate(meta, start=1):
    ws.cell(row=i, column=4, value=label).font = Font(bold=True)
    cell = ws.cell(row=i, column=5, value=value)
    ws.merge_cells(start_row=i, start_column=5, end_row=i, end_column=6)
    cell.fill = input_fill
    cell.border = box

header_row = 9
for c, title in enumerate(["Item / SKU", "Description", "Qty", "Est. unit cost", "Line total", "Budget / cost center"], start=1):
    cell = ws.cell(row=header_row, column=c, value=title)
    cell.font = Font(bold=True, color="FFFFFF")
    cell.fill = head_fill
    cell.alignment = Alignment(horizontal="center")
    cell.border = box

examples = [("BOX-12", "Shipping boxes, 12 x 9 x 4 (example)", 500, 0.62, None, "Fulfillment"), ("TAPE-48", "Packing tape, 48 mm (example)", 36, 3.25, None, "Fulfillment")]
first = header_row + 1
last = header_row + LINE_ROWS
for r in range(first, last + 1):
    values = examples[r - first] if r - first < len(examples) else (None,) * 6
    for c, value in enumerate(values, start=1):
        if c == 5:
            continue
        cell = ws.cell(row=r, column=c, value=value)
        cell.border = box
        cell.fill = input_fill
        if c == 4:
            cell.number_format = money
    total = ws.cell(row=r, column=5, value=f'=IF(OR(C{r}="",D{r}=""),"",N(C{r})*N(D{r}))')
    total.number_format = money
    total.border = box

sub = last + 1
for offset, (label, formula) in enumerate([("Subtotal", f"=SUM(E{first}:E{last})"), ("Tax and shipping (est.)", None), ("Total", f"=E{sub}+N(E{sub + 1})")]):
    row = sub + offset
    ws.cell(row=row, column=4, value=label).font = Font(bold=True)
    cell = ws.cell(row=row, column=5, value=formula)
    cell.number_format = money
    cell.border = box
    if formula is None:
        cell.fill = input_fill
    if label == "Total":
        cell.font = Font(bold=True)

reason = sub + 4
ws.cell(row=reason, column=1, value="Reason for purchase").font = Font(bold=True)
ws.merge_cells(start_row=reason, start_column=2, end_row=reason + 1, end_column=6)
ws.cell(row=reason, column=2).fill = input_fill
ws.cell(row=reason, column=2).border = box

sign = reason + 3
for offset, label in enumerate(["Approved by", "Signature", "Date approved", "Approved / rejected", "PO number issued"]):
    ws.cell(row=sign + offset, column=1, value=label).font = Font(bold=True)
    ws.merge_cells(start_row=sign + offset, start_column=2, end_row=sign + offset, end_column=3)
    ws.cell(row=sign + offset, column=2).fill = input_fill
    ws.cell(row=sign + offset, column=2).border = box

foot = sign + 6
ws.cell(row=foot, column=1, value="Line total = quantity x estimated unit cost. Costs are estimates until purchasing confirms them on the purchase order.").font = Font(italic=True, size=9, color="6B7280")
ws.cell(row=foot + 1, column=1, value="Free template from sparkinventory.com/purchase-requisition-template/").font = Font(size=8, color="9CA3AF")

ws.print_area = f"A1:F{foot + 1}"
ws.page_setup.orientation = "portrait"
ws.page_setup.fitToWidth = 1
ws.page_setup.fitToHeight = 1
ws.sheet_properties.pageSetUpPr.fitToPage = True

how = wb.create_sheet("How to use")
how.column_dimensions["A"].width = 100
for i, text in enumerate([
    "How to use this purchase requisition template",
    "1. Replace 'Your Company Name' with your own.",
    "2. Fill in the requisition number, date, who is asking, the department and the date the items are needed.",
    "3. Add one line per item: quantity and estimated unit cost. Line totals and the total calculate themselves.",
    "4. Write the reason for the purchase and the budget or cost center it comes from.",
    "5. The approver signs and marks it approved or rejected. Purchasing then issues a purchase order and writes its number here.",
    "6. Delete the two example lines before you use it.",
    "Google Sheets: File > Import > Upload this file. The formulas carry over.",
    "Spark Inventory holds purchase orders for approval before they are issued: sparkinventory.com",
], start=1):
    cell = how.cell(row=i, column=1, value=text)
    cell.alignment = Alignment(wrap_text=True)
    if i == 1:
        cell.font = Font(size=14, bold=True)

wb.properties.creator = "Spark Inventory"
wb.properties.title = "Purchase Requisition Template"
OUT.parent.mkdir(parents=True, exist_ok=True)
wb.save(OUT)
print(OUT)
