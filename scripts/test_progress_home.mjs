// SPDX-License-Identifier: Apache-2.0
// From the repository root, after installing the app dependencies and Chromium:
// nice node scripts/test_progress_home.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const { chromium } = createRequire(new URL('../app/package.json', import.meta.url))('playwright')
const pageHtml = await readFile(new URL('config/progress-dashboard-home.html', import.meta.url), 'utf8')
// The page sets its formulas with the app's own KaTeX, which both servers deliver under katex/.
const katexDist = fileURLToPath(new URL('../app/node_modules/katex/dist/', import.meta.url))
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
// The measured counts on 13 December. Missing path inventory must not become "0 von 0".
const head = '604cefa02bc1e0968c5a91f3276dd3959053d558'
const blob = 'https://github.com/enpasos/skillpilot/blob/'+head+'/'
const learningGoals = {
  head, dossier:blob+'docs/dev/canonical-math-physics-learning-flow-dossier-2026-12-11.md#steuerung',
  known:false, done:0, total:174, pathCount:0, pathTotal:null, places:[], placesTotal:17,
  subjects:[{subject:'Mathematik',total:89},{subject:'Physik',total:85}].map(s=>({
    ...s, maturity:'M7', known:false, allPathsKnown:false, done:[], places:[], paths:[],
  })),
  forecast:{label:'Noch keine Prognose',reason:'Es fehlt ein verlässlicher Ausgangsstand.',sample:0},
  obstacles:[{subject:'Mathematik',title:'Vom Zufluss zum Wasserstand',
    problem:'Die Becheraufgabe zählt als Nachweis der Bestandsrechnung. Volle Punkte sind ohne eine einzige Änderungsrate möglich.',
    action:'An zwei neuen Kurven begründen, wann die Menge am schnellsten wächst und wann sie am größten ist.',
    url:blob+'curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json#L73322'}],
}
const measured = {...base, measuredAt:'2026-12-13T06:54:21+01:00', learningGoals,
  sprints:{...base.sprints,current:{...current,day:2,
    contribution:'Wir wollen zwei Lücken für mehrere Kurse auf einmal schließen. Der Einstieg zeigt den Sinn, die Prüfung deckt eine falsche Erklärung auf.',
    decision:'Tritt dieselbe Lücke erneut auf, korrigieren wir die gemeinsame Ursache.',
    goals:[
      {title:'Q4.3 beginnt mit der Frage, wozu man komplexe Zahlen braucht.',node:'1.2.Q4',target:'alle',
        acceptance:'In allen acht hessischen Kursansichten steht vor der ersten Rechnung das Rätsel „Von 1 zu −1 in zwei gleichen Zügen“.',
        current:0,total:8,status:'hinter dem Plan',criteria:criteria('Mathematikkurs',8,0)},
      {title:'In fünf Physikaufgaben reicht richtiges Rechnen allein nicht zum Bestehen.',node:'2.1',target:'alle',
        acceptance:'Wer an der zentralen Fehlvorstellung festhält, bleibt selbst mit allen übrigen Punkten unter der Bestehensgrenze.',
        current:5,total:5,status:'erreicht',criteria:criteria('Physikaufgabe',5,5)},
    ]}}}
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
      if ([url, url+'?kurs=chemie', url+'?kurs=biologie', url+'?kurs=lineare-algebra'].includes(target)) return route.fulfill({contentType:'text/html',body:pageHtml})
      if (target === url+'data.json') return route.fulfill({json:response,status:response.root?200:202})
      const katexFile = target.startsWith(url+'katex/') && target.slice((url+'katex/').length)
      if (katexFile && /^[\w-]+(?:\/\w[\w.-]*|\.[\w.-]+)$/.test(katexFile)) return route.fulfill({path:katexDist+katexFile})
      errors.push('Unexpected request '+target)
      return route.abort()
    })
    const fits = async () => {
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,'page must fit '+width+'px')
    }
    const readable = async () => {
      assert.doesNotMatch(await page.locator('body').innerText(),forbidden)
      await fits()
    }
    await page.goto(url)
    await page.locator('#report').waitFor()
    assert.equal(await page.evaluate(()=>typeof window.katex?.renderToString),'function','KaTeX must load under '+prefix)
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
      await page.waitForFunction(()=>document.querySelector('#message').textContent.includes('erste Messung läuft. Der Stand'))
      response = {root:null,refreshing:true,measuring:{step:1,done:20,total:396}}
      await page.evaluate(()=>refresh())
      assert.match(await page.locator('#message').innerText(),/erste Messung läuft: Schritt 1 von 2, 20 von 396 Ständen/)
      assert.ok(await page.locator('#report').isHidden())
      response = structuredClone(base)
      response.sprints.current.goals[1].status = 'im Plan'
      await page.clock.fastForward(4100)
      await page.locator('#report').waitFor()
      assert.match(await page.locator('#sprint').innerText(),/im Plan/)
      assert.match(await page.locator('#timestamp').innerText(),/12\. Dezember 2026.*13:05\sUhr/)
    }
    // Both URLs must also pick up the new report while an old snapshot is on screen.
    response = measured
    await page.evaluate(()=>refresh())
    assert.equal(await page.locator('h1').innerText(),'Mathematik und Physik')
    assert.equal(await page.locator('.intro a').getAttribute('href'),'https://github.com/enpasos/skillpilot/commit/'+head)
    assert.equal(await page.getByRole('link',{name:'Dossier'}).getAttribute('href'),learningGoals.dossier)
    assert.equal(await page.locator('#basis a[href="./lernfluss/"]').evaluate(a=>a.href),url+'lernfluss/')
    assert.ok(await page.locator('#route-link').isVisible())
    assert.ok(await page.locator('#products').isHidden())
    assert.ok(await page.locator('#product-link').isHidden())
    assert.doesNotMatch(await page.locator('body').innerText(),/Produktbaum|Prozentpunkt|44,5\s*%|32,4\s*%|Ausblick, nicht zugesagt/)
    const scores = () => page.locator('#metrics .score').allTextContents()
    assert.deepEqual(await scores(),['0 belegt','Noch nicht erfasst','Noch nicht erfasst'])
    assert.match(await page.locator('#metrics').innerText(),/Lernwege bis zum Abitur.*noch offen.*Fachlich geprüfte Bausteine.*Vollständig geprüfte Einheiten.*0 von 174.*Mathematik 0\/89.*Physik 0\/85.*16 Länder.*ohne Landeswahl/s)
    assert.match(await page.locator('#metrics').innerText(),/Erfassung läuft noch/)
    assert.match(await page.locator('#basis').innerText(),/Noch keine Prognose.*Ausgangsstand/s)
    assert.match(await page.locator('#sprint').innerText(),/12\. bis 14\. Dezember.*1 von 2 Zielen erreicht.*zwei Lücken.*Q4\.3.*0 von 8.*Physikaufgaben.*5 von 5.*gemeinsame Ursache/s)
    assert.match(await page.locator('#barriers').innerText(),/Vom Zufluss zum Wasserstand.*Änderungsrate.*Nächster Schritt.*zwei neuen Kurven/s)
    assert.equal(await page.locator('#barriers a').getAttribute('href'),learningGoals.obstacles[0].url)
    assert.ok(await page.locator('#more-subjects').isHidden())
    await fits()

    await page.locator('#extras>summary').press('Enter')
    assert.match(await page.locator('#more-subjects').innerText(),/Chemie.*Übrige 15 Fächer/s)
    await page.locator('#evidence>summary').press('Space')
    assert.match(await page.locator('#evidence').innerText(),/noch nicht vollständig.*Mathematik · M7.*Physik · M7/s)
    await page.locator('#proposal>summary').press('Enter')
    assert.match(await page.locator('#proposal').innerText(),/15\. bis 20\. Dezember.*Vorschlag, noch nicht bestätigt.*Der Zuschnitt/s)
    const entry = page.locator('#accept-2026-12-12-0')
    assert.ok(await entry.locator('.criteria').isHidden())
    await entry.locator('summary').press('Space')
    assert.match(await entry.innerText(),/vor der ersten Rechnung/)
    assert.deepEqual(await entry.locator('.criteria b:visible').allTextContents(),Array(8).fill('offen'))
    assert.equal(await entry.locator('.criteria a').count(),7)
    await fits()

    // Same measurement time and sprint. Only the canonical results change.
    const updated = structuredClone(learningGoals)
    Object.assign(updated,{known:true,placesKnown:true,done:20,pathCount:1,pathTotal:2,places:['DE'],
      forecast:{label:'März 2027',reason:'20 zusätzliche Einheiten in 12 Kalendertagen.',sample:20}})
    updated.subjects.forEach((s,i)=>Object.assign(s,{
      known:true,allPathsKnown:true,places:i ? ['DE'] : ['DE','DE-HE'],
      done:Array.from({length:10},(_,k)=>(i?'S1.':'MA1.')+String(k+1).padStart(2,'0')),
      paths:[{label:i?'Bewegung <img src=x>':'Bestandsrechnung',passed:i===0}],
    }))
    Object.assign(updated,{blockCount:1,offerCount:16,offerTotal:115,offerUnits:['S1.06']})
    updated.subjects[1].blocks=[{unit:'S1.06',title:'Die Fahrt messen <img src=x>'}]
    updated.obstacles[0].url = 'https://github.com.invalid/unsafe'
    response = {...measured,learningGoals:updated}
    await page.evaluate(()=>refresh())
    assert.deepEqual(await scores(),['1 von 2','1 belegt','16 von 115'])
    assert.match(await page.locator('#metrics').innerText(),/20 von 174.*Geprüfte Kursangebote.*Einheit S1\.06/s)
    assert.match(await page.locator('#basis').innerText(),/1 von 17.*Die Fahrt messen <img src=x>/s)
    assert.match(await page.locator('#metrics').innerText(),/Mathematik 10\/89.*Physik 10\/85/s)
    assert.match(await page.locator('#basis').innerText(),/März 2027.*20 zusätzliche.*MA1\.01.*ohne Landeswahl.*DE-HE.*Bestandsrechnung \(geprüft\).*Bewegung <img src=x> \(offen\)/s)
    assert.equal(await page.locator('img,#barriers a').count(),0)
    for (const id of ['extras','evidence','proposal','accept-2026-12-12-0']) {
      assert.ok(await page.locator('#'+id).evaluate(el=>el.open),id+' must stay open on refresh')
    }
    assert.ok(await entry.locator('summary').evaluate(el=>el===document.activeElement),'summary must retain keyboard focus')
    await page.keyboard.press('Enter')
    assert.ok(await entry.locator('.criteria').isHidden())
    await fits()

    response = structuredClone(measured)
    response.learningGoals.planning = {since:'2026-12-12', sprints:6, days:4, remaining:174, daysPerExtraSprint:116,
      scenarios:[{effort:3,label:'November 2027'},{effort:6,label:'November 2028'},{effort:12,label:'Oktober 2030'}]}
    await page.evaluate(()=>refresh())
    assert.match(await page.locator('#program').innerText(),/Gesamtprognose.*6 Sprints in 4 Kalendertagen/s)
    assert.deepEqual(await page.locator('#program dd').allTextContents(),['November 2027','November 2028','Oktober 2030'])
    await page.locator('#calculation summary').press('Enter')
    assert.match(await page.locator('#calculation').innerText(),/174 offene Einheiten.*Abitur.*M8.*116 Tage/s)
    assert.match(await page.locator('#calculation').innerText(),/522.*1.044.*2.088 Sprints/s)
    await fits()
    response.learningGoals.planning = null
    response.learningGoals.forecast = {measured:true,label:'Mai 2028',reason:'Tempo aus 20 Abschlüssen.'}
    await page.evaluate(()=>refresh())
    assert.equal(await page.locator('#program').count(),0)
    assert.match(await page.locator('#basis').innerText(),/Einheiten voraussichtlich bis Mai 2028/)

    response = structuredClone(measured)
    const sprintByBlock = response.sprints.current
    sprintByBlock.total = 1
    sprintByBlock.reached = 0
    sprintByBlock.goals = [{...sprintByBlock.goals[0], blocks:['a','b','c','d','e'], current:4, total:5}]
    await page.reload()
    await page.locator('#metrics.goal-summary').waitFor()
    assert.match(await page.locator('#sprint').innerText(),/4 von 5 Bausteinen abgenommen/)
    await fits()

    response = structuredClone(measured)
    const finished = response.sprints.current
    finished.reached = finished.total
    Object.assign(finished.goals[0],{current:8,status:'erreicht',criteria:criteria('Mathematikkurs',8,8)})
    await page.reload()
    await page.locator('#metrics.goal-summary').waitFor()
    assert.match(await page.locator('#sprint').innerText(),/2 von 2 Zielen erreicht.*Nächster Sprint.*Vorschlag, noch nicht bestätigt.*Der Zuschnitt/s)
    assert.ok(await page.locator('#proposal .sprint-points').isVisible())
    await fits()

    response = structuredClone(measured)
    Object.assign(response.sprints.current, {start:'2026-12-15', end:'2026-12-16', estimated:true})
    await page.reload()
    await page.locator('#metrics.goal-summary').waitFor()
    assert.equal(await page.locator('#sprint h2').innerText(),'Sprint seit 15. Dezember · voraussichtlich bis 16. Dezember')
    await fits()
    response.sprints.current.overdue = true
    await page.evaluate(()=>refresh())
    assert.match(await page.locator('#sprint h2').innerText(),/Schätzung für 16. Dezember überschritten/)
    await fits()

    response = {...draft,learningGoals}
    await page.reload()
    await page.locator('#metrics.goal-summary').waitFor()
    assert.match(await page.locator('#sprint').innerText(),/kein Sprint bestätigt.*Vorschlag, noch nicht bestätigt/s)
    assert.ok(await page.locator('#proposal .sprint-points').isHidden())
    await fits()

    // One tile per block, even on a narrow screen. A refresh can change only the draft.
    const block = {id:'a',subject:'M',term:'8',name:'Prisma <img src=x>',question:'Wie groß ist es?',
      state:1,targets:2,met:['closing'],missing:['lesson']}
    const milestone = {name:'Etappe 1',note:'Oberstufe',total:2,m9:0,read:0,complete:0,tasks:1,lessons:0,left:2,eta:null,needs:14}
    const school = {subjects:{M:'Mathematik',P:'Physik'},day:'2026-12-23',blocks:[block,{...block,id:'b',subject:'P',term:'frei',name:'Tragfläche',state:0,met:[]}],
      pace:{done:4,days:2,since:'2026-12-22',known:false,goal:3},rule:{sample:5,days:3,reach:10},
      packages:[{...milestone,name:'Erstes Paket',blocks:['a']},{...milestone,name:'Zweites Paket',blocks:['b']}],
      stages:[milestone],total:{...milestone,name:'Beide Fächer auf M9'},work:null}
    response = {...measured,school}
    await page.evaluate(()=>refresh())
    for (const id of ['review','products','basis','sprint']) assert.ok(await page.locator('#'+id).isHidden())
    const summary = page.locator('#overview')
    assert.match(await summary.innerText(),/0 von 2\s+Bausteinen auf M9.*4 Lernziele/s)
    const tiles = page.locator('#overview button[data-block]')
    assert.equal(await tiles.count(),2)
    await tiles.first().click()
    const info = await page.locator('#block-info').innerText()
    assert.match(info,/Prisma <img src=x>.*angefangen.*es fehlen Lerntexte.*offen: 1 · Lernweg gangbar/s)
    assert.doesNotMatch(info,/2 · Abschluss/)
    assert.equal(await page.locator('#overview img').count(),0)
    await fits()
    // No date is shown before the sample is large enough; the page says what is missing instead.
    const pace = page.locator('#pace')
    assert.match(await pace.innerText(),/noch nicht abschätzbar\s+ab 14 geprüften Bausteinen/)
    assert.match(await page.locator('#pace-note').innerText(),/4 Bausteine in 2 Tagen.*noch zu wenig/s)
    // Without a note the first open package is the current one. The note names another and never counts.
    const active = page.locator('.packages .active')
    assert.match(await active.innerText(),/Erstes Paket.*in Arbeit/s)
    school.work = {asOf:'2026-12-23T06:00:00+01:00',package:1,steps:['Aufgabe <img src=x> entsteht']}
    Object.assign(school.pace,{done:20,days:5,known:true})
    school.stages = [{...milestone,read:1,left:1,eta:'2027-01-30',needs:null}]
    await page.evaluate(()=>refresh())
    assert.match(await active.innerText(),/Zweites Paket.*Aufgabe <img src=x> entsteht.*zählt erst auf main/s)
    assert.match(await pace.innerText(),/etwa 30\. Jan\.? 2027/)
    const deadline = page.locator('#deadline')
    assert.equal(await deadline.inputValue(),'2027-06-30')
    const original = await pace.textContent()
    await deadline.fill('2026-12-24')
    assert.notEqual(await pace.textContent(),original)
    await page.evaluate(()=>refresh())
    assert.equal(await deadline.inputValue(),'2026-12-24')
    await fits()

    // Chemistry has the same page with its own subject and pace. Its forecast includes the walk in the chat.
    assert.ok(await page.locator('#courses [data-course=chemistry]').isHidden())
    const read = {...block,id:'c',subject:'C',term:'Q1',name:'Vom Monomer zum Kunststoff',met:['path','closing','level','acceptance'],missing:[]}
    const part = {...milestone,name:'Grundkurs, Q1 bis Q3',note:'',m9:1,read:2,left:1,blocks:['c','d'],needs:3}
    response = {...response,chemistry:{...school,subjects:{C:'Chemie'},blocks:[{...read,state:3},{...read,id:'d',state:4,met:[...read.met,'chat']}],
      pace:{done:1,days:2,since:'2026-12-23',known:false,goal:4},packages:[part],stages:[part],total:{...part,name:'Chemie auf M9'},work:null}}
    await page.goto(url+'?kurs=chemie')
    await page.locator('#pace').waitFor()
    assert.equal(await page.locator('h1').innerText(),'Chemie')
    assert.equal(await page.locator('#courses [aria-current]').innerText(),'Chemie')
    assert.match(await page.locator('#overview').innerText(),/1 von 2\s+Bausteinen auf M9.*Chemie · 2.*Q1/s)
    assert.doesNotMatch(await page.locator('#overview').innerText(),/Mathematik|Physik|Klasse/)
    assert.equal(await page.locator('#overview button[data-block]').count(),2)
    assert.match(await page.locator('#pace').innerText(),/ab 3 Bausteinen auf M9/)
    assert.match(await page.locator('#pace-note').innerText(),/1 Baustein in 2 Tagen auf M9 gebracht/)
    await page.locator('#overview button[data-block]').first().click()
    assert.match(await page.locator('#block-info').innerText(),/geprüft, Chat fehlt.*vollständig ✓.*offen: 4 · Im Chat durchgespielt/s)
    await fits()
    Object.assign(response.chemistry.pace,{done:4})
    await page.evaluate(()=>refresh())
    assert.match(await page.locator('#pace').innerText(),/noch nicht abschätzbar\s+ab 3 Tagen/)
    // Before the course is on main, Biology shows only the dated local note.
    response = {...response,biology:{subjects:{B:'Biologie'},blocks:[],work:{asOf:'2026-12-24T07:00:00+01:00',package:0,steps:['Die Lesung läuft.']}}}
    await page.goto(url+'?kurs=biologie')
    await page.locator('#school-work').waitFor()
    assert.equal(await page.locator('h1').innerText(),'Biologie')
    assert.equal(await page.locator('#courses [aria-current]').innerText(),'Biologie')
    assert.match(await page.locator('#overview').innerText(),/Auf main liegt noch kein Baustein.*Die Lesung läuft.*zählt erst auf main/s)
    await fits()
    // While blocks are still to be read, its page counts the readings.
    response = {...response,biology:{...response.chemistry,subjects:{B:'Biologie'},
      blocks:response.chemistry.blocks.map(b=>({...b,subject:'B'})),pace:{...response.chemistry.pace,goal:3}}}
    await page.evaluate(()=>refresh())
    await page.locator('#pace').waitFor()
    assert.match(await page.locator('#overview').innerText(),/Biologie · 2/)
    assert.doesNotMatch(await page.locator('#overview').innerText(),/beide Fächer/)
    assert.match(await page.locator('#pace-note').innerText(),/bis auf den Chat geprüft/)
    await page.goto(url)
    await page.locator('#pace').waitFor()
    assert.equal(await page.locator('#courses [aria-current]').innerText(),'Mathematik und Physik')

    // The local work note never changes either the main counts or the central course award.
    const m9Criteria = Object.fromEntries(['path','closing','level','chat','acceptance'].map(key=>[key,{met:true,findings:[]}]))
    const unit = {id:'z',part:'Teil I',name:'Rang',question:'Wann gibt es eine Lösung?',targets:1,cards:1,
      exceptions:0,comics:0,state:3,m9:{criteria:m9Criteria,performances:[],maxPoints:10,passingPoints:8}}
    const algebra = {day:'2026-12-20',m8:true,m9Report:true,courseM9:false,blocks:[unit],chatRuns:2,walkRuns:1,
      walk:{met:false},work:{asOf:response.measuredAt,forecast:'Frühestens morgen.',questions:['Begründung <img src=x>']}}
    response.linearAlgebra = algebra
    await page.goto(url+'?kurs=lineare-algebra')
    const outlook = page.locator('#algebra-outlook')
    await outlook.waitFor()
    assert.match(await page.locator('.course-line').innerText(),/1 von 1 Bausteinen.*2 von 2.*1 von 2/s)
    assert.match(await outlook.innerText(),/Frühestens morgen/)
    assert.match(await page.locator('#algebra-work').innerText(),/Begründung <img src=x>/)
    assert.equal(await page.locator('#overview img').count(),0)
    await fits()
    delete algebra.work
    await page.evaluate(()=>refresh())
    assert.match(await outlook.innerText(),/Kursvergabe steht noch aus/)
    Object.assign(algebra,{courseM9:true,walkRuns:2,walk:{met:true}})
    await page.evaluate(()=>refresh())
    assert.match(await outlook.innerText(),/Kurs auf M9/)
    assert.doesNotMatch(await page.locator('#overview').innerText(),/Abschluss noch nicht abschätzbar/)
    await fits()
    await page.close()
  }
  assert.deepEqual(errors,[])
  console.log('PASS product and learning goal snapshots, sprint and proposal, keyboard, 320px dark, direct and Workbench URLs')
} finally {
  await browser.close()
}
