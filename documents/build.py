#!/usr/bin/env python3
"""Fresh Wind Music document builder.
Usage: python3 documents/build.py documents/quote-judea-kinnor-music.json
Needs node + playwright. Renders a letterhead PDF (quote or invoice) into documents/output/."""
import base64, html, json, sys, pathlib
import subprocess

HERE = pathlib.Path(__file__).parent
ROOT = HERE.parent
biz = json.loads((HERE / "business.json").read_text())
doc_path = pathlib.Path(sys.argv[1])
doc = json.loads(doc_path.read_text())
logo = base64.b64encode((ROOT / "public/images/site/logo-mark.png").read_bytes()).decode()
e = html.escape
money = lambda v: ("-" if v < 0 else "") + "R" + f"{abs(v):,.0f}".replace(",", " ") if False else ("-" if v < 0 else "") + "R" + f"{abs(v):,.2f}".replace(",", " ")

rows, total = "", 0
for s in doc["sections"]:
    items = [i for i in s["items"] if i["q"]]   # lines with qty 0 are left off the document
    if not items:
        continue
    rows += f'<tr class="sec"><td colspan="4">{e(s["title"])}</td></tr>'
    for i in items:
        amt = i["q"] * i["r"]; total += amt
        cls = ' class="disc"' if i.get("discount") else ""
        qty = "" if i.get("discount") else f'{i["q"]:g}'
        rate = "" if i.get("discount") else money(i["r"])
        rows += (f'<tr{cls}><td><b>{e(i["d"])}</b><span>{e(i.get("n",""))}</span></td>'
                 f'<td class="c">{qty}</td><td class="r">{rate}</td><td class="r">{money(amt)}</td></tr>')

pct = doc.get("deposit_percent", 0)
deposit = round(total * pct / 100, 2); balance = total - deposit
is_quote = doc["type"].upper() == "QUOTATION"
if is_quote:
    extra = (f'<div class="dep"><span>{pct}% deposit to confirm booking</span><span>{money(deposit)}</span></div>'
             f'<div><span>Balance on delivery</span><span>{money(balance)}</span></div>')
else:
    paid = doc.get("deposit_paid", 0)
    extra = (f'<div><span>Less: deposit paid</span><span>-{money(paid)}</span></div>' if paid else "") + \
            f'<div class="dep"><span>BALANCE DUE</span><span>{money(total - paid)}</span></div>'
b = {**biz["bank"], **(json.loads((HERE / "bank.local.json").read_text()) if (HERE / "bank.local.json").exists() else {})}
bank = "".join(f"<div><span>{k}</span>{e(v)}</div>" for k, v in [
    ("Account name", b["account_name"]), ("Bank", b["bank"]), ("Account no.", b["account_number"]),
    ("Branch code", b["branch_code"]), ("Account type", b["account_type"]), ("Reference", doc["number"])] if v)
notes = "".join(f"<li>{e(n)}</li>" for n in doc.get("notes", []))
client_lines = "".join(f"<div>{e(l)}</div>" for l in doc["client"].get("lines", []))
validity = f'<div><span>Valid until</span>{e(doc["valid_until"])}</div>' if is_quote else \
           f'<div><span>Due date</span>{e(doc.get("due_date",""))}</div>'

page = f"""<!doctype html><html><head><meta charset="utf-8"><style>
@page {{ size:A4; margin:0 }}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{font:8.6pt/1.3 'Helvetica Neue',Arial,sans-serif;color:#1a1d22;width:210mm;height:296mm;overflow:hidden;position:relative}}
.band{{background:#101216;color:#f4f0e8;padding:6mm 14mm 5mm;display:flex;align-items:center;gap:7mm;border-bottom:1.2mm solid #5f8f82}}
.band img{{height:16mm}}
.brand{{flex:1}}
.brand h1{{white-space:nowrap;font:400 16pt Georgia,'Times New Roman',serif;letter-spacing:.2em;text-transform:uppercase}}
.brand h1 em{{font-style:normal;color:#7fb0a1}}
.brand p{{font-size:7.5pt;letter-spacing:.32em;text-transform:uppercase;color:#a1a4aa;margin-top:1.5mm}}
.doc{{text-align:right}}
.doc h2{{font:400 17pt Georgia,serif;letter-spacing:.2em;color:#7fb0a1}}
.doc p{{font-size:8.5pt;color:#c9c5bb;margin-top:1mm}}
.wrap{{padding:5mm 14mm 0}}
.meta{{display:flex;justify-content:space-between;gap:8mm;font-size:8.5pt;color:#555a63}}
.meta>div{{flex:1}} .meta .r{{text-align:right}} .meta .r span{{text-align:left;margin-right:3mm}}
.meta span,.bank span{{display:inline-block;min-width:27mm;font-size:7pt;letter-spacing:.14em;text-transform:uppercase;color:#7a7f88}}
.lbl{{font-size:7pt;letter-spacing:.18em;text-transform:uppercase;color:#5f8f82;margin-bottom:1.5mm;font-weight:700}}
.parties{{display:flex;gap:8mm;margin:4mm 0 3mm;padding:2.5mm 0;border-top:.3mm solid #d9d6cf;border-bottom:.3mm solid #d9d6cf}}
.parties>div{{flex:1}} .parties b{{font-size:12pt;font-family:Georgia,serif;font-weight:400}}
table{{width:100%;border-collapse:collapse}}
th{{text-align:left;font-size:7pt;letter-spacing:.16em;text-transform:uppercase;color:#7a7f88;padding:0 0 2mm;border-bottom:.4mm solid #101216}}
th.c,td.c{{text-align:center;width:14mm}} th.r,td.r{{text-align:right;width:28mm}}
td{{padding:.9mm 0;border-bottom:.2mm solid #ebe8e1;vertical-align:top}}
td span{{display:block;font-size:7pt;line-height:1.15;color:#7a7f88}}
tr.sec td{{padding:2.2mm 0 .6mm;font-size:7.2pt;letter-spacing:.18em;text-transform:uppercase;color:#5f8f82;font-weight:700;border-bottom:.3mm solid #5f8f82}}
tr.disc td{{color:#2f6b5a}}
.totals{{margin:3mm 0 0 auto;width:80mm}}
.totals div{{display:flex;justify-content:space-between;padding:.9mm 0;border-bottom:.2mm solid #ebe8e1}}
.totals .t{{background:#101216;color:#f4f0e8;padding:2.6mm 3mm;margin-top:1.5mm;font:400 11pt Georgia,serif;letter-spacing:.06em;border:0}}
.totals .t b{{color:#7fb0a1}}
.totals .dep{{font-weight:700;color:#2f6b5a}}
.cols{{display:flex;gap:10mm;margin-top:5mm}} .cols>div{{flex:1;font-size:8.5pt}}
.bank div{{padding:.5mm 0}}
ul{{padding-left:4mm;color:#555a63}} li{{margin-bottom:1mm}}
.foot{{position:absolute;bottom:0;left:0;right:0;background:#101216;color:#a1a4aa;text-align:center;font-size:7.5pt;letter-spacing:.14em;padding:4mm 14mm;border-top:1mm solid #5f8f82}}
.foot .fn{{color:#f4f0e8;font:400 10pt Georgia,serif;letter-spacing:.28em;text-transform:uppercase}} .foot .fs{{color:#7fb0a1;margin:1mm 0 1.5mm;letter-spacing:.12em;font-size:8pt}}
</style></head><body>
<div class="band"><img src="data:image/png;base64,{logo}"><div class="brand"><h1>Fresh <em>Wind</em> Music</h1><p>{e(biz["tagline"])}</p></div>
<div class="doc"><h2>{e(doc["type"])}</h2><p>No. {e(doc["number"])}</p></div></div>
<div class="wrap">
<div class="meta"><div>{"<br>".join(e(a) for a in biz["address"])}<br>{e(biz["phone"])} &nbsp;/&nbsp; {e(biz["phone2"])}<br>{e(biz["email"])}</div>
<div class="r"><div><span>Date</span>{e(doc["date"])}</div>{validity}</div></div>
<div class="parties"><div><div class="lbl">Prepared for</div><b>{e(doc["client"]["name"])}</b>{client_lines}</div>
<div><div class="lbl">Project</div>{e(doc["project"])}</div></div>
<table><tr><th>Description</th><th class="c">Qty</th><th class="r">Rate</th><th class="r">Amount</th></tr>{rows}</table>
<div class="totals"><div><span>Subtotal</span><span>{money(total)}</span></div>
<div><span>VAT</span><span>Not VAT registered</span></div>
<div class="t"><span>TOTAL</span><b>{money(total)}</b></div>
{extra}</div>
<div class="cols"><div class="bank"><div class="lbl">Payment details</div>{bank}</div>
<div><div class="lbl">Terms &amp; notes</div><ul>{notes}</ul></div></div></div>
<div class="foot"><div class="fn">{e(biz["name"])}</div><div class="fs">A subsidiary of {e(biz["subsidiary_of"])}</div><div class="fw">{e(biz["website"])} &nbsp;·&nbsp; Thank you for choosing us</div></div>
</body></html>"""

if not is_quote:  # invoices: blue and white
    for old, new in {"#101216": "#12408c", "#5f8f82": "#2f6fd6", "#7fb0a1": "#bcd4ff", "#2f6b5a": "#12408c",
                     "#f4f0e8": "#ffffff", "#a1a4aa": "#c3d5f5", "#c9c5bb": "#dbe6fb"}.items():
        page = page.replace(old, new)

out = HERE / "output" / f"{doc['number']}-{doc['client']['name'].replace(' ','-')}"
out.with_suffix(".html").write_text(page)
subprocess.run(["node", str(HERE / "render.js"), str(out.with_suffix(".html"))], check=True)
print(f"total={money(total)} deposit={money(deposit)} balance={money(balance)}\n{out}.pdf")
