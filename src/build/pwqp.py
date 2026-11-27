# «Solo prompter» (Adrian, 2026-11-27: A): paste a text, read it in the prompter; the open episode is never touched.
SDU = __import__("pathlib").Path(__file__).resolve().parents[1].as_uri() + "/"
import asyncio
from playwright.async_api import async_playwright
SB = open("mock_sb.js").read()
fails = []
def ok(n, c, x=""):
    print(("ok   " if c else "FAIL ") + n, x if not c else "")
    if not c: fails.append(n)
PASTE = ("Bienvenidos a esta lectura de prueba del prompter rápido. Hoy leemos un texto que no es un episodio. "
         "La segunda frase sigue aquí para que haya más de una línea que leer.\n\n"
         "Un párrafo más, con otra idea, para que el texto tenga un poco de cuerpo y el tiempo se pueda medir bien.")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for ui in ["es", "en"]:
            n = ui
            pg = await b.new_page(viewport={"width": 1400, "height": 900}); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.add_init_script(f"window.__SB_MODE='guest'; localStorage.setItem('sd-intro','1'); localStorage.setItem('sd-ui','{ui}')")
            await pg.route("**/supabase.min.js", lambda r: r.fulfill(body=SB, content_type="application/javascript"))
            await pg.goto(SDU + "standalone/site/index.html"); await pg.wait_for_timeout(500)
            await pg.evaluate("startDemo('mid')"); await pg.wait_for_timeout(800)
            await pg.evaluate("goPhase && goPhase('write')"); await pg.wait_for_timeout(300)
            before = await pg.evaluate("({ v: $('script').value, n: (gCompute(), G.secs.length), t: G.text, first: G.U[0].text })")
            lbl = "Solo prompter" if ui == "es" else "Just the prompter"
            ok(f"{n}: the button sits beside «Borrar guion» with its label", await pg.evaluate("(() => { const b = $('qpBtn'); return !!b && b.nextElementSibling === $('clearBtn') && b.offsetParent !== null && b.textContent; })()") == lbl)
            await pg.click("#qpBtn"); await pg.wait_for_timeout(200)
            ok(f"{n}: the sheet opens, empty, «Abrir prompter» off until there is text", await pg.evaluate("$('qpDlg').open && $('qpText').value === '' && $('qpGo').disabled && document.activeElement === $('qpText')"))
            await pg.fill("#qpText", PASTE); await pg.wait_for_timeout(450)
            cnt = await pg.evaluate("$('qpCount').textContent")
            ok(f"{n}: the count line shows words and ≈ time", ("palabras" if ui == "es" else "words") in cnt and "≈" in cnt, cnt)
            await pg.click("#qpGo"); await pg.wait_for_timeout(400)
            st = await pg.evaluate("({ on: PP.on, has: $('ppCol').textContent.includes('prompter rápido'), ep: $('ppCol').textContent.includes(%s), mode: PP.mode })" % repr(before["first"][:40]))
            ok(f"{n}: the prompter shows the pasted text, not the episode", st["on"] and st["has"] and not st["ep"] and st["mode"] == "prompter", st)
            await pg.evaluate("gCompute(); window.dispatchEvent(new Event('resize'))"); await pg.wait_for_timeout(300)
            ok(f"{n}: a recompute while it is open keeps the pasted text", await pg.evaluate("G.text.includes('prompter rápido') && $('ppCol').textContent.includes('prompter rápido')"))
            await pg.keyboard.press("Escape"); await pg.wait_for_timeout(300)
            after = await pg.evaluate("({ v: $('script').value, t: G.text, n: G.secs.length, q: !!G.quickPP, pp: !!$('pp'), first: G.U[0].text })")
            ok(f"{n}: closed: the episode's script and figures are back, untouched", not after["pp"] and not after["q"] and after["v"] == before["v"] and after["t"] == before["t"] and after["n"] == before["n"] and after["first"] == before["first"], {k: (after[k] == before[k]) for k in ["v", "t", "n", "first"]})
            await pg.click("#qpBtn"); await pg.wait_for_timeout(200)
            ok(f"{n}: reopening keeps the pasted text (this session only)", await pg.evaluate("$('qpText').value") == PASTE)
            await pg.click("#qpCancel"); await pg.wait_for_timeout(150)
            ok(f"{n}: «Cancelar» closes it, nothing opened", await pg.evaluate("!$('qpDlg').open && !PP.on"))
            ok(f"{n}: no page errors", not errs, errs)
            await pg.close()
        # the welcome card (first visit) offers it too, and stays
        pg = await b.new_page(viewport={"width": 1400, "height": 900}); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.add_init_script("window.__SB_MODE='guest'; localStorage.setItem('sd-ui','es')")
        await pg.route("**/supabase.min.js", lambda r: r.fulfill(body=SB, content_type="application/javascript"))
        await pg.goto(SDU + "standalone/site/index.html"); await pg.wait_for_timeout(700)
        ok("welcome card: «Solo prompter» is there", await pg.evaluate("!!$('introCard') && !!$('introQp') && $('introQp').textContent === 'Solo prompter'"))
        await pg.click("#introQp"); await pg.wait_for_timeout(200)
        ok("welcome card: it opens the sheet and the card stays", await pg.evaluate("$('qpDlg').open && !!$('introCard')"))
        ok("welcome card: no page errors", not errs, errs)
        await b.close()
    print("\n" + (f"{len(fails)} FAILED" if fails else "all ok"))
    raise SystemExit(1 if fails else 0)
asyncio.run(main())
