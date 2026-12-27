// SPDX-License-Identifier: Apache-2.0
/** The page behind the preview pictures of the paths (makeGoalPathPreviews.ts): 1200 by 630, no numbers, which change. */
import { createRoot } from 'react-dom/client'
import 'katex/dist/katex.min.css'
import '../../src/index.css'
import { PathPicture } from '../../src/components/goalPath/GoalPathBoard'
import { MathText } from '../../src/components/MathText'
import { buildGoalPath, type GoalPathData } from '../../src/utils/goalPath'

declare global { interface Window { goalPathPreview: { data: GoalPathData; language: 'de' | 'en'; general: boolean } } }

const { data, language, general } = window.goalPathPreview
const label = (de: string, en: string) => language === 'en' ? en : de
const path = buildGoalPath(data, 6)!
createRoot(document.getElementById('root')!).render(<div className="preview">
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
