// SPDX-License-Identifier: Apache-2.0
// From the repository root, after installing the app dependencies and Chromium:
// nice node scripts/test_progress_home.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'

const { chromium } = createRequire(new URL('../app/package.json', import.meta.url))('playwright')
const pageHtml = await readFile(new URL('config/progress-dashboard-home.html', import.meta.url), 'utf8')
const goals = [
  {title:'Der Zuschnitt der Einheiten in Hessen ist fertig.',node:'1'},
  {title:'Jedes Ziel in Hessen hat ein geprüftes Bild.',node:'1'},
  {title:'Jede Einheit in Physik E hat einen Einstieg.',node:'1.1.E'},
  {title:'Jede Einheit in Physik Q1 hat einen Einstieg.',node:'1.1.Q1'},
]
const node = (id, label, units, percent, children = [], etaLabel = 'frühestens März bis Mai 2027') => ({
  id, label, units, percent, children, stand: units + ' Einheiten', delta: -.1, rows: [],
  etaLabel: percent === 100 ? 'fertig' : etaLabel, finished: percent === 100,
  detail: percent === 100 ? '' : 'Ohne englische Bezeichnungen und Bestehensgrenzen.', unknown: [],
})
const root = node('0', 'Gymnasium in neuer Form', 2039, 32.4, [
  node('1', 'Hessen · Mathematik und Physik', 262, 44.5, [
    node('1.1', 'Physik, Oberstufe', 68, 47, [
      node('1.1.E', 'E · Mechanik', 29, 47, [
        { ...node('1.1.E.openings', 'Einstiege', 29, 48.3, [], 'noch kein Termin · ruht'),
          stand: '14 von 29 · Einstiege', detail: 'Seit dem 1. Dezember ohne Änderung.',
          rows: [{label:'Einstiege', done:14, total:29, open:15}] },
      ]),
      node('1.1.Q1', 'Q1 · Elektrisches und magnetisches Feld', 8, 36),
    ], 'frühestens Januar bis Mai 2027'),
    node('1.2', 'Mathematik, Oberstufe', 107, 43, [node('1.2.Q4','Q4 · Komplexe Zahlen',6,32)]),
    node('1.3', 'Physik, Sekundarstufe I', 21, 45),
    node('1.4', 'Mathematik, Sekundarstufe I', 66, 44),
    node('1.5', 'Physik · Fachliche Fehler', 1, 100),
    node('1.6', 'Mathematik · Fachliche Fehler', 1, 100),
  ]),
  node('2', 'Gemeinsamer Lernfluss · Mathematik und Physik', 174, .1, [
    node('2.1', 'Physik', 85, 0), node('2.2', 'Mathematik', 89, .2),
  ], 'noch kein Termin'),
  node('3', 'Weitere Länder · Mathematik und Physik', 1129, 32, [
    node('3.1', 'Physik', 528, 36), node('3.2', 'Mathematik', 601, 29),
  ]),
  node('4', 'Chemie, Biologie, Wirtschaftswissenschaften', 648, 30),
  node('5', 'Übrige 15 Fächer · Gliederung in Lerneinheiten', 1432, 100),
])
root.delta = .23
const evidence = 'https://github.com/enpasos/skillpilot/blob/main/docs/README.md'
const delivery = 'https://github.com/enpasos/skillpilot/pull/469'
const proposal = {start:'2026-12-15', end:'2026-12-20', confirmed:null,
  contribution:'Die nächsten Einheiten bauen auf den ersten Einstiegen auf.',
  decision:'Bei weiteren Lücken prüfen wir zuerst die Vorbereitung.',
  goals:goals.map((goal,i)=>({...goal,target:'alle',
    acceptance:'Der vollständige Stand ist für jede Einheit einzeln sichtbar.',
    evidence:i===0 ? evidence : 'https://github.com.example.org/test',
    start:10, startTotal:29, current:10, total:29,
    open:[19,59,15,8][i], done7:[63,2,0,0][i], ambitious:i===3,
    pace:['nur für einen Teil gemessen','41 je Arbeitstag','6 je Arbeitstag · zuletzt am 1.12.','6 je Arbeitstag · zuletzt am 1.12.'][i],
  }))}
const criteria = (label,count,done) => Array.from({length:count},(_,i)=>({
  label:label+' '+(i+1), passed:i<done, url:i ? evidence : 'https://github.com.invalid/unsafe',
}))
const current = {...proposal, start:'2026-12-12', end:'2026-12-14', confirmed:'2026-12-12',
  contribution:'Die Lernenden können direkt mit Mechanik beginnen.',
  decision:'Fehlt eine Voraussetzung, ergänzen wir sie zuerst.', day:1, days:3, reached:1, total:2,
  goals:[
    {...proposal.goals[0], node:'1.2.Q4', title:'Die Mathematikkurse bieten den Einstieg an.',
      status:'erreicht', progress:100, criteria:criteria('Mathematikkurs',8,8), current:8, total:8, start:0, startTotal:8},
    {...proposal.goals[2], node:'2.1', title:'Die Physikaufgaben haben klare Bewertungskriterien.',
      status:'hinter dem Plan', progress:40, criteria:criteria('Physikaufgabe',5,2), current:2, total:5, start:1, startTotal:4},
  ]}
const review = [{...current, start:'2026-12-07', end:'2026-12-11', closed:true, confirmed:'2026-12-07',
  contribution:'Die Einheiten haben einen eindeutigen Abschluss.',
  goals:[{...proposal.goals[0], status:'nicht erreicht', current:21, progress:72},
    {...proposal.goals[1],withdrawn:'2026-12-09'}], total:1, reached:0,
  delta1:-.1, delta2:0, unitsAdded:75, forGoals:1, deliveries:[
    {title:'Vier Einstiege in Physik (#469)', url:delivery, effect:'4 Einstiege in Physik E',forGoals:true},
    {title:'PR #465 · CI · bf4fad07bc · <img src=x>',url:'javascript:alert(1)',effect:'kein Knoten bewegt',forGoals:false},
  ]}]
const base = {root, measuredAt:'2026-12-12T13:05:00+01:00', refreshing:false, stale:false,
  sprints:{current, proposal, review, outlook:[{id:'1.1',title:'Physik, Oberstufe',date:'2026-12-29'}]}}
const draft = {...base, sunday:'Rückblick und Vorschlag\n'+'<img src=x>\n'.repeat(10), sprints:{...base.sprints, current:null,
  proposal:{...proposal, notices:['Zusammen 23 Einstiege. Mit bisherigen Pausen wären in einer Woche rund 13 zu erwarten.']},
  choice:'Zur Wahl stehen die Arbeit an den hessischen Kursen und der gemeinsame Lernfluss für Mathematik und Physik.'}}
const forbidden = /\b(?:CI|Vorschau|Arbeitskopie|Gegenprobe|Rückpfeil|W1|Prüffall|Phasen?)(?![\p{L}\d])|#\d+|\b[0-9a-f]{7,40}\b/iu
const errors = []
const browser = await chromium.launch()
try {
  for (const [prefix,width,colorScheme] of [['/',1360,'light'],['/__progress-dashboard/',320,'dark']]) {
    const page = await browser.newPage({viewport:{width,height:900},colorScheme,locale:'de-DE'})
    page.setDefaultTimeout(4000)
    page.on('pageerror',error=>errors.push(String(error)))
    const url = 'http://127.0.0.1:8770' + prefix
    let response = base
    await page.route('**/*',route=>{
      const target = route.request().url()
      if (target === url) return route.fulfill({contentType:'text/html',body:pageHtml})
      if (target === url+'data.json') return route.fulfill({json:response,status:response.root?200:202})
      errors.push('Unexpected request '+target)
      return route.abort()
    })
    const readable = async () => {
      assert.doesNotMatch(await page.locator('body').innerText(),forbidden)
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,'page must fit '+width+'px')
    }
    await page.goto(url)
    await page.locator('#report').waitFor()
    assert.match(await page.locator('h1').innerText(),/Gymnasium in neuer Form/)
    assert.match(await page.locator('.intro').innerText(),/Niveau des Kurses Lineare Algebra/)
    const metrics = await page.locator('.metric').allInnerTexts()
    assert.equal(metrics.length,2)
    assert.match(metrics[0],/Hessen · Mathematik und Physik.*44,5\s*%.*frühestens.*−0,1.*7 Tagen/s)
    assert.match(metrics[1],/Gesamt.*32,4\s*%.*frühestens.*\+0,2/s)
    const sprint = await page.locator('#sprint').innerText()
    assert.match(sprint,/Sprint 12\. bis 14\. Dezember.*Tag 1 von 3 · 1 von 2 Zielen erreicht/s)
    assert.match(sprint,/direkt mit Mechanik beginnen.*Fehlt eine Voraussetzung.*Die Mathematikkurse.*für jede Einheit einzeln sichtbar/s)
    assert.match(sprint,/Sprint 15\. bis 20\. Dezember.*Vorschlag, noch nicht bestätigt/s)
    assert.doesNotMatch(sprint,/Physikaufgabe 1|Mathematikkurs 1|auf den ersten Einstiegen auf/)
    const audit = page.locator('#values-2026-12-12-1')
    await audit.locator('summary').press('Enter')
    assert.match(await audit.innerText(),/2\.1.*Physik.*1 von 4.*2 von 5.*alle 5/s)
    assert.deepEqual(await audit.locator('.criteria b').allTextContents(),['belegt','belegt','offen','offen','offen'])
    assert.equal(await audit.locator('.criteria a').count(),4)
    assert.equal(await audit.locator('.criteria a').first().getAttribute('href'),evidence)
    assert.equal(await page.locator('#sprint .running .audit>a').getAttribute('href'),evidence)
    await page.locator('#values-2026-12-12-0 summary').press('Space')
    assert.equal(await page.locator('#values-2026-12-12-0 .criteria li:visible').count(),8)
    assert.match(await page.locator('#values-2026-12-12-0').innerText(),/1\.2\.Q4.*Komplexe Zahlen/s)
    await page.locator('#proposal>summary').press('Enter')
    assert.match(await page.locator('#proposal').innerText(),/auf den ersten Einstiegen auf.*Bei weiteren Lücken.*Der Zuschnitt/s)
    await page.locator('#values-2026-12-15-0 summary').press('Space')
    assert.match(await page.locator('#values-2026-12-15-0').innerText(),/Start \(vorläufig\).*10 von 29/s)
    await readable()
    assert.deepEqual(await page.locator('#sprint .running .pill').allTextContents(),['erreicht','hinter dem Plan'])
    for (const product of root.children.flatMap(n=>[n,...n.children])) {
      const row = page.locator(`[data-id="${product.id}"] > .node-row`)
      assert.ok(await row.isVisible(),product.id)
      const content = await row.innerText()
      assert.ok(content.includes(product.label),product.label)
      assert.ok(content.includes(product.etaLabel),product.etaLabel)
      assert.ok(content.includes(product.stand),product.stand)
      assert.ok(content.includes(product.percent.toFixed(1).replace('.',',')+' %'))
    }
    assert.equal(await page.locator('.node-link').evaluate(a=>a.href),url+'lernfluss/')
    assert.equal(await page.getByText('E · Mechanik',{exact:true}).isVisible(),false)
    assert.ok(await page.locator('[data-id="2.1"] > .marked').isVisible())
    await readable()

    await page.locator('#forecast-1').press('Enter')
    assert.match(await page.locator('#description-1').innerText(),/Bestehensgrenzen/)
    await page.locator('#forecast-1').press('Space')
    await page.locator('[id="toggle-1.1"]').press('Enter')
    assert.ok(await page.getByText('E · Mechanik',{exact:true}).isVisible())
    await page.locator('[id="toggle-1.1.E"]').press('Space')
    await page.locator('[id="toggle-1.1.E.openings"]').press('Enter')
    assert.match(await page.locator('#tree').innerText(),/noch kein Termin · ruht.*Seit dem 1\. Dezember/s)
    assert.match(await page.locator('#weeks').innerText(),/21 von 29.*nicht erreicht.*75 Einheiten dazugekommen.*2 Lieferungen, davon 1 für die Sprintziele/s)
    assert.ok(!await page.locator('.delivery').isVisible())
    assert.ok(await page.locator('#sunday').isHidden())
    assert.match(await page.locator('.week').innerText(),/eindeutigen Abschluss.*Der Zuschnitt.*Gestrichen am 9\. Dezember/s)
    await page.locator('.week .audit summary').first().press('Enter')
    assert.match(await page.locator('.week .audit').first().innerText(),/Endstand.*21 von 29/s)
    await page.locator('.week>details>summary').press('Enter')
    assert.equal(await page.locator('.delivery a').getAttribute('href'),delivery)
    assert.match(await page.locator('.delivery').innerText(),/Vier Einstiege.*kein Knoten bewegt/s)
    assert.equal(await page.locator('img').count(),0)
    await page.getByText('Ausblick, nicht zugesagt',{exact:true}).press('Enter')
    assert.ok(await page.locator('#outlook').isVisible())
    await readable()

    response = draft
    await page.reload()
    await page.locator('#report').waitFor()
    assert.match(await page.locator('#sprint').innerText(),/Vorschlag, noch nicht bestätigt.*41 je Arbeitstag.*Über dem gemessenen Tempo/s)
    assert.match(await page.locator('.choice').innerText(),/Zusammen 23 Einstiege.*rund 13/s)
    assert.equal(await page.locator('#tree .marked').count(),0)
    assert.ok(await page.locator('#sunday-message').isHidden())
    await page.locator('#sunday summary').press('Enter')
    assert.equal((await page.locator('#sunday-message').innerText()).split('\n').length,10)
    assert.equal(await page.locator('#sunday img').count(),0)
    await readable()
    await page.locator('#jump-proposal-2').press('Enter')
    assert.ok(await page.getByText('E · Mechanik',{exact:true}).isVisible())
    assert.equal(await page.evaluate(()=>document.activeElement.id),'toggle-1.1.E')
    if (prefix === '/') {
      // Keep the last reading usable while measuring. A newer report must not
      // close a branch or move keyboard focus away from the product.
      await page.clock.install()
      response = {...draft, measuredAt:'2026-12-12T13:08:00+01:00', refreshing:true, stale:true}
      await page.evaluate(()=>refresh())
      assert.match(await page.locator('#message').innerText(),/im Hintergrund/)
      assert.equal(await page.evaluate(()=>document.activeElement.id),'toggle-1.1.E')
      assert.ok(await page.getByText('E · Mechanik',{exact:true}).isVisible())
      response = {root:null,refreshing:true}
      await page.reload()
      await page.waitForFunction(()=>document.querySelector('#message').textContent.includes('erste Messung'))
      assert.ok(await page.locator('#report').isHidden())
      response = structuredClone(base)
      response.sprints.current.goals[1].status = 'im Plan'
      await page.clock.fastForward(4100)
      await page.locator('#report').waitFor()
      assert.match(await page.locator('#sprint').innerText(),/im Plan/)
      assert.match(await page.locator('#timestamp').innerText(),/12\. Dezember 2026.*13:05\sUhr/)
    }
    await page.close()
  }
  assert.deepEqual(errors,[])
  console.log('PASS product home, sprint and proposal, keyboard, 320px dark, direct and Workbench URLs')
} finally {
  await browser.close()
}
