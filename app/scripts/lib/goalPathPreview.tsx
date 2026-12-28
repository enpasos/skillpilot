// SPDX-License-Identifier: Apache-2.0
/**
 * The page behind the pictures of the paths (makeGoalPathPreviews.ts): the previews of sent links, 1200 by 630 and without
 * numbers, which change, and the first picture of the README, the path as the Cockpit shows it to a learner.
 */
import { useEffect, useLayoutEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import 'katex/dist/katex.min.css'
import '../../src/index.css'
import { GoalPathBoard, PathPicture } from '../../src/components/goalPath/GoalPathBoard'
import { ShareGoalPath } from '../../src/components/goalPath/ShareGoalPath'
import { MathText } from '../../src/components/MathText'
import { buildGoalPath, pathClosure, type GoalPathData } from '../../src/utils/goalPath'

declare global { interface Window { goalPathPreview: { data: GoalPathData; language: 'de' | 'en'; general: boolean; learner?: boolean }; moveLearner?: (goals: number) => void } }

const { data, language, general, learner } = window.goalPathPreview
const label = (de: string, en: string) => language === 'en' ? en : de
const path = buildGoalPath(data, 6)!

/**
 * A learner on the way to the next goal: `moveLearner(n)` puts the next step on the n-th goal of the longest path, or
 * between two of them, and everything this goal needs is reached. The moving label is the only addition to the view.
 */
// eslint-disable-next-line react-refresh/only-export-components -- a page of its own, never refreshed
function LearnerPath() {
  const [position, setPosition] = useState(0), [place, setPlace] = useState<{ left: number; top: number } | null>(null)
  const next = path.spine[Math.round(position)], reached = pathClosure(next, path.needs)
  useEffect(() => { window.moveLearner = goals => flushSync(() => setPosition(goals)) }, [])
  useLayoutEffect(() => {
    // The view draws its picture once it knows its size.
    let frame = 0
    const look = () => {
      const line = document.querySelectorAll<SVGPathElement>('.gp-picture > svg > .gp-line--spine')[Math.min(Math.floor(position), path.spine.length - 2)]
      if (!line) { frame = requestAnimationFrame(look); return }
      const { x, y } = line.getPointAtLength((position - Math.min(Math.floor(position), path.spine.length - 2)) * line.getTotalLength())
      setPlace({ left: x + 16, top: y - 11 })
    }
    look()
    return () => cancelAnimationFrame(frame)
  }, [position])
  return <div className="learner-path">
    <style>{`
      html, body { background: transparent !important; }
      .learner-path { position: relative; width: 1120px; height: 688px; overflow: hidden; border: 1px solid #c9d3dd; border-radius: 14px; }
      .learner-path .gp * { animation: none !important; }
      .learner-path > .next { position: absolute; margin: 0; transform: translateY(-100%); padding: 2px 8px 3px; border-radius: 6px; background: #fbbf24; color: #14202c;
        font: 700 13px/1.25 'Segoe UI', 'Open Sans', 'DejaVu Sans', system-ui, sans-serif; white-space: nowrap; }
    `}</style>
    <GoalPathBoard data={data} language={language} getState={id => id === next ? 'active' : reached.has(id) ? 'own' : undefined}
      actions={<ShareGoalPath address={data.address} title={path.goal.title} language={language} />} />
    {place && <p className="next" style={place}>{label('Nächster Schritt', 'Next step')}</p>}
  </div>
}

createRoot(document.getElementById('root')!).render(learner ? <LearnerPath /> : <div className="preview">
  <style>{`
    .preview { position: relative; width: 1200px; height: 630px; overflow: hidden; background: #0a1424; color: #fff; font-family: 'Segoe UI', 'Open Sans', 'DejaVu Sans', system-ui, sans-serif; }
    .preview .gp-picture { position: absolute; left: 0; bottom: 0; background: radial-gradient(120% 90% at 70% 100%, #17375c 0%, #0f2038 48%, #0a1424 100%); }
    .preview .gp-picture * { animation: none !important; }
    .preview header { position: absolute; z-index: 1; top: 44px; left: 60px; right: 60px; }
    .preview header p { margin: 0; color: #a9bfd6; font-size: 32px; }
    .preview header h1 { margin: 4px 0 0; max-width: 1080px; font-size: 58px; line-height: 1.12; font-weight: 700; letter-spacing: -1px; text-wrap: balance; }
    .preview footer { position: absolute; z-index: 1; left: 60px; bottom: 36px; font-size: 28px; font-weight: 700; }
    .preview footer span { margin-left: 14px; color: #a9bfd6; font-weight: 400; }
  `}</style>
  <PathPicture data={data} path={path} language={language} width={1200} height={630} across inset={{ low: general ? 190 : 210, high: 80 }} />
  <header>{general ? <h1>{label('Der ganze Weg zu einem Lernziel', 'The whole path to a learning goal')}</h1>
    : <><p>{label('Der ganze Weg zu', 'The whole path to')}</p><h1><MathText text={path.goal.title} /></h1></>}</header>
  <footer>SkillPilot<span>{label('Lernkarte', 'Learning map')}</span></footer>
</div>)
