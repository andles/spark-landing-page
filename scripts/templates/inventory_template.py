"""Builds public/templates/inventory-template.xlsx and inventory-list-template.csv,
the free downloads on /inventory-template/. Run:
python3 scripts/templates/inventory_template.py   (requires openpyxl)
Example rows are illustrative, not Spark data."""
import csv
from pathlib import Path

from openpyxl import Workbook
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side

ROOT = Path(__file__).resolve().parents[2] / "public" / "templates"
ROWS = 200
thin = Side(style="thin", color="C9CED6")
box = Border(left=thin, right=thin, top=thin, bottom=thin)
head_fill = PatternFill("solid", fgColor="1F2937")
alert_fill = PatternFill("solid", fgColor="FDE2E1")
money = '"$"#,##0.00'

LIST_COLUMNS = [
    ("SKU", 14, None), ("Item name", 30, None), ("Category", 16, None), ("Location / bin", 14, None),
    ("Qty on hand", 12, "0"), ("Unit", 9, None), ("Unit cost", 11, money), ("Stock value", 13, money),
    ("Reorder point", 13, "0"), ("Reorder qty", 12, "0"), ("Supplier", 20, None), ("Lead time (days)", 15, "0"),
    ("Reorder?", 11, None), ("Notes", 24, None),
]
EXAMPLES = [
    ("MUG-12", "Ceramic mug, 12 oz", "Kitchen", "A-01", 84, "each", 3.40, None, 60, 120, "Example Supplier A", 21, None, "Example row"),
    ("BOX-S", "Gift box, small", "Packaging", "B-04", 35, "each", 0.85, None, 80, 250, "Example Supplier B", 10, None, "Example row"),
    ("TEA-EB", "Loose tea, English breakfast 100 g", "Grocery", "C-12", 140, "each", 4.10, None, 50, 100, "Example Supplier C", 14, None, "Example row"),
]


def header(ws, columns, row=1):
    for c, (title, width, _) in enumerate(columns, start=1):
        cell = ws.cell(row=row, column=c, value=title)
        cell.font = Font(bold=True, color="FFFFFF")
        cell.fill = head_fill
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        cell.border = box
        ws.column_dimensions[cell.column_letter].width = width
    ws.freeze_panes = ws.cell(row=row + 1, column=1)


wb = Workbook()

# Sheet 1: inventory list with value and reorder flag.
ws = wb.active
ws.title = "Inventory list"
header(ws, LIST_COLUMNS)
for r in range(2, ROWS + 2):
    values = EXAMPLES[r - 2] if r - 2 < len(EXAMPLES) else (None,) * len(LIST_COLUMNS)
    for c, value in enumerate(values, start=1):
        cell = ws.cell(row=r, column=c, value=value)
        cell.border = box
        fmt = LIST_COLUMNS[c - 1][2]
        if fmt:
            cell.number_format = fmt
    ws.cell(row=r, column=8, value=f'=IF(OR(E{r}="",G{r}=""),"",E{r}*G{r})')
    ws.cell(row=r, column=13, value=f'=IF(OR(E{r}="",I{r}=""),"",IF(E{r}<=I{r},"REORDER","OK"))')
ws.conditional_formatting.add(f"A2:N{ROWS + 1}", FormulaRule(formula=['$M2="REORDER"'], fill=alert_fill))
total_row = ROWS + 3
ws.cell(row=total_row, column=7, value="Total value").font = Font(bold=True)
total = ws.cell(row=total_row, column=8, value=f"=SUM(H2:H{ROWS + 1})")
total.number_format = money
total.font = Font(bold=True)
ws.auto_filter.ref = f"A1:N{ROWS + 1}"

# Sheet 2: stock count sheet with variance.
cs = wb.create_sheet("Count sheet")
count_cols = [("SKU", 14, None), ("Item name", 30, None), ("Location / bin", 14, None), ("Expected qty", 13, "0"),
              ("Counted qty", 13, "0"), ("Variance", 11, "0"), ("Variance %", 11, "0.0%"), ("Unit cost", 11, money),
              ("Variance value", 14, money), ("Counted by", 14, None), ("Count date", 12, "yyyy-mm-dd")]
header(cs, count_cols)
for r in range(2, ROWS + 2):
    if r - 2 < len(EXAMPLES):
        ex = EXAMPLES[r - 2]
        for c, value in enumerate((ex[0], ex[1], ex[3], ex[4], None, None, None, ex[6]), start=1):
            cs.cell(row=r, column=c, value=value)
    cs.cell(row=r, column=6, value=f'=IF(E{r}="","",E{r}-D{r})')
    cs.cell(row=r, column=7, value=f'=IF(OR(E{r}="",D{r}="",D{r}=0),"",(E{r}-D{r})/D{r})')
    cs.cell(row=r, column=9, value=f'=IF(OR(F{r}="",H{r}=""),"",F{r}*H{r})')
    for c in range(1, len(count_cols) + 1):
        cell = cs.cell(row=r, column=c)
        cell.border = box
        if count_cols[c - 1][2]:
            cell.number_format = count_cols[c - 1][2]
cs.conditional_formatting.add(f"A2:K{ROWS + 1}", FormulaRule(formula=['AND($F2<>"",$F2<>0)'], fill=alert_fill))

# Sheet 3: how to use.
how = wb.create_sheet("How to use")
how.column_dimensions["A"].width = 110
lines = [
    "How to use this inventory template",
    "Inventory list: one row per item (SKU). Type the quantity on hand, unit cost and reorder point; Stock value and Reorder? fill in themselves.",
    "Reorder? says REORDER (and the row turns red) when quantity on hand is at or below the reorder point.",
    "Not sure what reorder point to use? Use the free calculator at sparkinventory.com/reorder-point-calculator/.",
    "Count sheet: copy SKUs and expected quantities from the list, count the shelf, and type the counted quantity. Variance shows what to investigate.",
    "Delete the three example rows before you use it. Columns you do not need can be deleted; Stock value and Reorder? need columns E, G and I.",
    "Google Sheets: File > Import > Upload this file. Formulas and the red highlighting carry over.",
    "Outgrowing the spreadsheet? Upload it to Spark Inventory: the import maps your columns, and Spark forecasts every SKU and recommends what to reorder. sparkinventory.com",
]
for i, text in enumerate(lines, start=1):
    cell = how.cell(row=i, column=1, value=text)
    cell.alignment = Alignment(wrap_text=True, vertical="top")
    if i == 1:
        cell.font = Font(size=14, bold=True)

wb.properties.creator = "Spark Inventory"
wb.properties.title = "Inventory Template"
ROOT.mkdir(parents=True, exist_ok=True)
wb.save(ROOT / "inventory-template.xlsx")

# Plain CSV of the list (no formulas) for apps that want CSV.
with open(ROOT / "inventory-list-template.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow([c[0] for c in LIST_COLUMNS if c[0] not in ("Stock value", "Reorder?")])
    for ex in EXAMPLES:
        w.writerow([v for (col, v) in zip(LIST_COLUMNS, ex) if col[0] not in ("Stock value", "Reorder?")])
print("ok")
