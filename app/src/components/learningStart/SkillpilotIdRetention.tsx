import { useTranslation } from '../../hooks/useTranslation'

/** The learner decides whether this browser remembers the ID. */
export function SkillpilotIdRetention({ remember, disabled, onChange }: { remember: boolean; disabled: boolean; onChange: (remember: boolean) => void }) {
  const copy = useTranslation().startPage.login.idRetention
  return <fieldset data-testid="skillpilot-id-retention" className="ls-choice">
    <legend>{copy.question}</legend>
    <div>
      {([[false, copy.secureTitle, copy.secureText], [true, copy.convenientTitle, copy.convenientText]] as const).map(([value, title, text]) => (
        <label key={title} data-chosen={remember === value || undefined}>
          <input type="radio" name="skillpilot-id-retention" checked={remember === value} disabled={disabled} onChange={() => onChange(value)} />
          <span><strong>{title}</strong><small>{text}</small></span>
        </label>
      ))}
    </div>
  </fieldset>
}
