"""Builds public/templates/bill-of-materials-template.xlsx, the free download
on /bill-of-materials-template/. Run: python3 scripts/templates/bill_of_materials_template.py
Requires openpyxl. The example rows are illustrative, not Spark data."""
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation

OUT = Path(__file__).resolve().parents[2] / "public" / "templates" / "bill-of-materials-template.xlsx"
LINE_ROWS = 25
thin = Side(style="thin", color="C9CED6")
box = Border(left=thin, right=thin, top=thin, bottom=thin)
head_fill = PatternFill("solid", fgColor="1F2937")
input_fill = PatternFill("solid", fgColor="F3F6FA")
money = '"$"#,##0.00'
money4 = '"$"#,##0.0000'

wb = Workbook()
ws = wb.active
ws.title = "Bill of Materials"
ws.sheet_view.showGridLines = False
widths = (14, 16, 30, 11, 8, 11, 9, 12, 12, 13, 10, 11, 12, 18)
for i, width in enumerate(widths):
    ws.column_dimensions[chr(ord("A") + i)].width = width

ws["A1"] = "BILL OF MATERIALS"
ws["A1"].font = Font(size=20, bold=True)
ws["A2"] = "Your Company Name"
ws["A2"].font = Font(size=12, bold=True)

header = [
    ("Finished good", "Soy candle, 8 oz (example)", "Build quantity", 500),
    ("Finished good SKU", "CANDLE-8-LAV", "Labor and overhead per unit", 1.50),
    ("Revision", "A", "BOM date", ""),
]
for offset, (l1, v1, l2, v2) in enumerate(header):
    r = 4 + offset
    ws.cell(row=r, column=1, value=l1).font = Font(bold=True)
    cell = ws.cell(row=r, column=2, value=v1)
    ws.merge_cells(start_row=r, start_column=2, end_row=r, end_column=3)
    cell.fill = input_fill
    cell.border = box
    ws.cell(row=r, column=6, value=l2).font = Font(bold=True)
    ws.merge_cells(start_row=r, start_column=6, end_row=r, end_column=8)
    cell = ws.cell(row=r, column=9, value=v2)
    cell.fill = input_fill
    cell.border = box
BUILD = "$I$4"
LABOR = "$I$5"
ws["I5"].number_format = money

header_row = 9
titles = ["Type", "Component SKU", "Description", "Qty per unit", "Unit", "Unit cost", "Scrap %",
          "Qty per unit incl. scrap", "Qty for build", "Extended cost", "On hand", "Shortfall", "Builds from stock", "Supplier"]
for c, title in enumerate(titles, start=1):
    cell = ws.cell(row=header_row, column=c, value=title)
    cell.font = Font(bold=True, color="FFFFFF")
    cell.fill = head_fill
    cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
    cell.border = box
ws.row_dimensions[header_row].height = 32

examples = [
    ("Raw material", "WAX-SOY", "Soy wax (example)", 0.5, "lb", 2.10, 0.03, 240, "Example supplier"),
    ("Component", "WICK-8", "Cotton wick (example)", 1, "each", 0.08, 0.02, 600, "Example supplier"),
    ("Component", "JAR-8", "Glass jar, 8 oz (example)", 1, "each", 1.15, 0.01, 480, "Example supplier"),
    ("Raw material", "OIL-LAV", "Lavender fragrance oil (example)", 0.8, "oz", 0.45, 0.02, 450, "Example supplier"),
    ("Component", "LID-8", "Tin lid (example)", 1, "each", 0.30, 0, 600, "Example supplier"),
    ("Packaging", "LBL-8", "Printed label (example)", 1, "each", 0.12, 0.05, 550, "Example supplier"),
]
type_rule = DataValidation(type="list", formula1='"Raw material,Component,Sub-assembly,Packaging,Consumable"', allow_blank=True)
unit_rule = DataValidation(type="list", formula1='"each,pack,lb,oz,kg,g,ft,in,m,L,mL,gal"', allow_blank=True)
ws.add_data_validation(type_rule)
ws.add_data_validation(unit_rule)

first = header_row + 1
last = header_row + LINE_ROWS
for r in range(first, last + 1):
    ex = examples[r - first] if r - first < len(examples) else None
    inputs = {1: ex[0], 2: ex[1], 3: ex[2], 4: ex[3], 5: ex[4], 6: ex[5], 7: ex[6], 11: ex[7], 14: ex[8]} if ex else {}
    for c in (1, 2, 3, 4, 5, 6, 7, 11, 14):
        cell = ws.cell(row=r, column=c, value=inputs.get(c))
        cell.fill = input_fill
        cell.border = box
    ws.cell(row=r, column=6).number_format = money
    ws.cell(row=r, column=7).number_format = "0.0%"
    formulas = {
        8: (f'=IF(D{r}="","",D{r}*(1+N(G{r})))', "0.0###"),
        9: (f'=IF(H{r}="","",H{r}*{BUILD})', "#,##0.0#"),
        10: (f'=IF(OR(I{r}="",F{r}=""),"",ROUND(I{r}*F{r},2))', money),
        12: (f'=IF(OR(I{r}="",K{r}=""),"",MAX(0,I{r}-K{r}))', "#,##0.0#"),
        13: (f'=IF(OR(H{r}="",K{r}=""),"",IF(H{r}=0,"",INT(K{r}/H{r}+0.000000001)))', "#,##0"),
    }
    for c, (formula, fmt) in formulas.items():
        cell = ws.cell(row=r, column=c, value=formula)
        cell.number_format = fmt
        cell.border = box
    type_rule.add(f"A{r}")
    unit_rule.add(f"E{r}")

summary = last + 2
rows = [
    ("Material cost per unit", f"=SUMPRODUCT(H{first}:H{last},F{first}:F{last})", money4),
    ("Labor and overhead per unit", f"={LABOR}", money),
    ("Total cost per unit", f"=I{summary}+I{summary + 1}", money4),
    ("Total cost for the build", f"=ROUND(I{summary + 2}*{BUILD},2)", money),
    ("Most you can build from stock entered", f'=IF(COUNT(M{first}:M{last})=0,"",MIN(M{first}:M{last}))', "#,##0"),
]
for i, (label, formula, fmt) in enumerate(rows):
    r = summary + i
    ws.cell(row=r, column=6, value=label).font = Font(bold=True)
    ws.merge_cells(start_row=r, start_column=6, end_row=r, end_column=8)
    cell = ws.cell(row=r, column=9, value=formula)
    cell.number_format = fmt
    cell.border = box
    cell.font = Font(bold=True)

ws.cell(row=summary, column=1, value="Notes for the build").font = Font(bold=True)
ws.merge_cells(start_row=summary + 1, start_column=1, end_row=summary + 4, end_column=4)
ws.cell(row=summary + 1, column=1).fill = input_fill
ws.cell(row=summary + 1, column=1).alignment = Alignment(vertical="top", wrap_text=True)

foot = summary + 6
ws.cell(row=foot, column=1, value="Scrap % adds extra material: qty incl. scrap = qty per unit × (1 + scrap %). Builds from stock = on hand ÷ qty incl. scrap, rounded down.").font = Font(italic=True, size=9, color="6B7280")
ws.cell(row=foot + 1, column=1, value="Free template from sparkinventory.com/bill-of-materials-template/").font = Font(size=8, color="9CA3AF")
ws.freeze_panes = ws.cell(row=first, column=1)
ws.print_area = f"A1:N{foot + 1}"
ws.page_setup.orientation = "landscape"
ws.page_setup.fitToWidth = 1
ws.page_setup.fitToHeight = 0
ws.sheet_properties.pageSetUpPr.fitToPage = True

how = wb.create_sheet("How to use")
how.column_dimensions["A"].width = 100
for i, text in enumerate([
    "How to use this bill of materials template",
    "1. Enter the finished good, its SKU and revision, the number of units to build, and labor and overhead per unit in the shaded cells at the top.",
    "2. Add one row per component: type, SKU, description, quantity per finished unit, unit, unit cost and scrap %.",
    "3. Qty incl. scrap, qty for build, extended cost and the cost per unit calculate themselves.",
    "4. Enter stock on hand to see each component's shortfall and the most units you can build from the stock you have.",
    "5. Delete the six example rows (a candle) before you use it.",
    "Multi-level products: list each sub-assembly as one row (type Sub-assembly) at its own cost, then copy this sheet to give the sub-assembly its own BOM.",
    "Google Sheets: File > Import > Upload this file. The formulas carry over.",
    "Spark Inventory keeps multi-level BOMs, works out the materials each manufacturing order needs, and drafts purchase orders for what is short: sparkinventory.com",
], start=1):
    cell = how.cell(row=i, column=1, value=text)
    cell.alignment = Alignment(wrap_text=True)
    if i == 1:
        cell.font = Font(size=14, bold=True)

wb.properties.creator = "Spark Inventory"
wb.properties.title = "Bill of Materials Template"
OUT.parent.mkdir(parents=True, exist_ok=True)
wb.save(OUT)
print(OUT)
