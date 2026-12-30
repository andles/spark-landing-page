"""Builds public/templates/line-sheet-template.xlsx, the free download on
/line-sheet-template/. Run: python3 scripts/templates/line_sheet_template.py
Requires openpyxl. The example rows are illustrative, not Spark data."""
from pathlib import Path

from openpyxl import Workbook
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side

OUT = Path(__file__).resolve().parents[2] / "public" / "templates" / "line-sheet-template.xlsx"
STYLE_ROWS = 25
MONEY = '"$"#,##0.00'
thin = Side(style="thin", color="C9CED6")
box = Border(left=thin, right=thin, top=thin, bottom=thin)
head_fill = PatternFill("solid", fgColor="1F2937")
input_fill = PatternFill("solid", fgColor="F3F6FA")
warn_fill = PatternFill("solid", fgColor="FDE68A")

wb = Workbook()
ws = wb.active
ws.title = "Line Sheet"
ws.sheet_view.showGridLines = False
# Photo, SKU, Style, Variant, Wholesale, MSRP, Margin, Keystone, Case pack, Order qty, Full cases, Line total
for col, width in zip("ABCDEFGHIJKL", (12, 14, 26, 12, 11, 10, 10, 10, 9, 9, 10, 12)):
    ws.column_dimensions[col].width = width

ws["A1"] = "Your Brand"
ws["A1"].font = Font(size=20, bold=True)
ws["A2"] = "Line sheet: season or collection"
ws["A2"].font = Font(size=12, bold=True)
ws["A3"] = "Contact name, email, phone, website"

meta = [("Ship window", ""), ("Order by", None), ("Terms", "Net 30"), ("Opening minimum", 250), ("Ordering store", "")]
for i, (label, value) in enumerate(meta, start=1):
    ws.cell(row=i, column=9, value=label).font = Font(bold=True)
    ws.merge_cells(start_row=i, start_column=10, end_row=i, end_column=12)
    cell = ws.cell(row=i, column=10, value=value)
    cell.fill = input_fill
    cell.border = box
ws["J2"].number_format = "yyyy-mm-dd"
ws["J4"].number_format = MONEY

header_row = 7
titles = ["Photo", "SKU", "Style", "Variant", "Wholesale", "MSRP", "Margin", "Keystone", "Case pack", "Order qty", "Full cases", "Line total"]
for c, title in enumerate(titles, start=1):
    cell = ws.cell(row=header_row, column=c, value=title)
    cell.font = Font(bold=True, color="FFFFFF")
    cell.fill = head_fill
    cell.alignment = Alignment(horizontal="center", wrap_text=True)
    cell.border = box

examples = [
    ("CDL-08-FIG", "Soy candle 8 oz (example)", "Fig", 11, 24, 6, 12),
    ("CDL-08-PIN", "Soy candle 8 oz (example)", "Pine", 11, 24, 6, 6),
    ("MAT-BOX", "Match box (example)", "Black", 3.5, 6, 12, 10),
]
first = header_row + 1
last = header_row + STYLE_ROWS
for r in range(first, last + 1):
    ws.row_dimensions[r].height = 30
    values = examples[r - first] if r - first < len(examples) else (None,) * 7
    ws.cell(row=r, column=1).border = box
    for c, value in zip((2, 3, 4, 5, 6, 9, 10), values):
        cell = ws.cell(row=r, column=c, value=value)
        cell.border = box
        cell.fill = input_fill
        cell.alignment = Alignment(vertical="center")
    ws.cell(row=r, column=5).number_format = MONEY
    ws.cell(row=r, column=6).number_format = MONEY
    formulas = {
        7: (f'=IF(OR(N(E{r})<=0,N(F{r})<=0),"",ROUND((F{r}-E{r})/F{r},3))', "0.0%"),
        8: (f'=IF(OR(N(E{r})<=0,N(F{r})<=0),"",IF(F{r}>=2*E{r},"Yes","No"))', None),
        11: (f'=IF(OR(N(J{r})<=0,N(I{r})<=1),"",IF(MOD(J{r},INT(I{r}))=0,"Yes","No"))', None),
        12: (f'=IF(OR(N(J{r})<=0,N(E{r})<=0),"",ROUND(J{r}*E{r},2))', MONEY),
    }
    for c, (formula, fmt) in formulas.items():
        cell = ws.cell(row=r, column=c, value=formula)
        cell.border = box
        cell.alignment = Alignment(horizontal="center", vertical="center")
        if fmt:
            cell.number_format = fmt

for col in "HK":
    ws.conditional_formatting.add(f"{col}{first}:{col}{last}", FormulaRule(formula=[f'{col}{first}="No"'], fill=warn_fill))

tot = last + 1
summary = [
    ("Units ordered", f"=SUM(J{first}:J{last})", "0"),
    ("ORDER TOTAL", f"=SUM(L{first}:L{last})", MONEY),
    ("Short of opening minimum", f'=IF(OR(L{tot + 1}<=0,N(J4)<=L{tot + 1}),0,J4-L{tot + 1})', MONEY),
    ("Styles not in whole cases", f'=COUNTIF(K{first}:K{last},"No")', "0"),
]
for i, (label, formula, fmt) in enumerate(summary):
    r = tot + i
    lab = ws.cell(row=r, column=8, value=label)
    lab.font = Font(bold=True)
    lab.alignment = Alignment(horizontal="right")
    ws.merge_cells(start_row=r, start_column=8, end_row=r, end_column=11)
    cell = ws.cell(row=r, column=12, value=formula)
    cell.border = box
    cell.number_format = fmt
    if label == "ORDER TOTAL":
        cell.font = Font(bold=True)

sign = tot + len(summary) + 1
ws.cell(row=sign, column=1, value="Buyer signature: ______________________________").font = Font(size=10)
ws.cell(row=sign, column=8, value="Date: ____________").font = Font(size=10)
foot = sign + 2
ws.cell(row=foot, column=1, value="Margin is the retailer's margin at MSRP. Keystone means MSRP is at least twice wholesale. Order in whole cases.").font = Font(italic=True, size=9, color="6B7280")
ws.cell(row=foot + 1, column=1, value="Free template from sparkinventory.com/line-sheet-template/").font = Font(size=8, color="9CA3AF")

ws.print_area = f"A1:L{foot + 1}"
ws.page_setup.orientation = "landscape"
ws.page_setup.fitToWidth = 1
ws.page_setup.fitToHeight = 0
ws.sheet_properties.pageSetUpPr.fitToPage = True
ws.print_title_rows = f"{header_row}:{header_row}"

how = wb.create_sheet("How to use")
how.column_dimensions["A"].width = 100
for i, text in enumerate([
    "How to use this line sheet template",
    "1. Replace 'Your Brand', the season and the contact line with your own. Fill in the ship window, order deadline, terms and opening minimum.",
    "2. Add one row per orderable variant: SKU, style, variant, wholesale price, MSRP and case pack. Insert a product photo in the Photo column (Insert > Picture > Place in cell).",
    "3. Margin and Keystone calculate themselves. A 'No' under Keystone means MSRP is less than twice wholesale.",
    "4. To use it as a wholesale order form, the buyer fills in the store and an order quantity per row. Line totals, the order total and the minimum check calculate themselves.",
    "5. A 'No' under Full cases means the quantity is not a whole number of cases.",
    "6. Delete the three example rows, then save as PDF to send, or share the sheet for buyers to fill in.",
    "Google Sheets: File > Import > Upload this file. The formulas carry over.",
    "Spark Inventory gives each wholesale customer a sign-in B2B store with their own prices and your minimum order: sparkinventory.com",
], start=1):
    cell = how.cell(row=i, column=1, value=text)
    cell.alignment = Alignment(wrap_text=True)
    if i == 1:
        cell.font = Font(size=14, bold=True)

wb.properties.creator = "Spark Inventory"
wb.properties.title = "Line Sheet Template"
OUT.parent.mkdir(parents=True, exist_ok=True)
wb.save(OUT)
print(OUT)
