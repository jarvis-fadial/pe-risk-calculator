'use client'

import { useMemo, useState } from 'react'
import { Activity, AlertTriangle, CheckCircle2, ClipboardList, HeartPulse, RotateCcw } from 'lucide-react'
import { calculateAll } from '../lib/calculator.js'

const initialState = {
  confirmed: false,
  symptomatic: true,
  incidentalAsymptomatic: false,
  location: 'segmentalOrProximal',
  age: 55,
  male: false,
  heartRate: 92,
  systolicBp: 118,
  respiratoryRate: 18,
  temperatureC: 37,
  oxygenSat: 96,
  oxygenLiters: 0,
  cancer: false,
  heartFailure: false,
  chronicLungDisease: false,
  chronicCardiopulmonaryDisease: false,
  alteredMentalStatus: false,
  dvtSigns: false,
  peMostLikely: false,
  immobilizationOrSurgery: false,
  previousVte: false,
  hemoptysis: false,
  estrogenUse: false,
  unilateralLegSwelling: false,
  recentSurgeryOrTrauma: false,
  recentLowerLimbSurgeryOrFracture: false,
  unilateralLowerLimbPain: false,
  lowerLimbPainOnPalpationAndUnilateralEdema: false,
  dDimerFeu: '',
  rvDysfunction: false,
  troponinElevated: false,
  bnpElevated: false,
  biomarkerElevated: false,
  saddlePe: false,
  concomitantDvt: false,
  transientHypotension: false,
  hypoperfusion: false,
  normotensiveShock: false,
  persistentHypotension: false,
  recurrentHypotension: false,
  cardiogenicShock: false,
  refractoryShock: false,
  cardiacArrest: false,
  supplementalOxygen: false,
  nonRebreather: false,
  approachingVentilatorySupport: false,
  positivePressureVentilation: false,
  hypoxemicRespiratoryFailure: false,
  ventilatoryFailure: false,
  hemodynamicallyUnstable: false,
  thrombolysisOrEmbolectomyNeeded: false,
  activeBleedingOrHighRisk: false,
  oxygenMoreThan24Hours: false,
  peDuringAnticoagulation: false,
  severePainIvMeds: false,
  medicalOrSocialAdmissionReason: false,
  crClUnder30: false,
  severeLiverImpairment: false,
  pregnant: false,
  historyOfHit: false,
}

const yesNo = [
  ['No', false],
  ['Yes', true],
]

function setValue(setForm, key, value) {
  setForm((current) => ({ ...current, [key]: value }))
}

function Toggle({ label, hint, value, onChange }) {
  return (
    <button type="button" className={`toggle ${value ? 'active' : ''}`} onClick={() => onChange(!value)}>
      <span className="label">{label}</span>
      {hint ? <span className="hint">{hint}</span> : null}
    </button>
  )
}

function NumberField({ label, value, onChange, suffix, min, step = 'any' }) {
  return (
    <div className="field">
      <label>{label}</label>
      <input min={min} step={step} type="number" value={value} onChange={(event) => onChange(event.target.value === '' ? '' : Number(event.target.value))} />
      {suffix ? <small>{suffix}</small> : null}
    </div>
  )
}

function Choice({ label, value, onChange, options = yesNo }) {
  return (
    <div className="field">
      <label>{label}</label>
      <select value={String(value)} onChange={(event) => onChange(event.target.value === 'true')}>
        {options.map(([text, optionValue]) => <option value={String(optionValue)} key={text}>{text}</option>)}
      </select>
    </div>
  )
}

function Card({ title, icon, description, children, badge }) {
  return (
    <section className="card">
      <div className="section-title">
        <div>
          <h2>{icon} {title}</h2>
          {description ? <p>{description}</p> : null}
        </div>
        {badge ? <span className="badge blue">{badge}</span> : null}
      </div>
      {children}
    </section>
  )
}

function scoreText(results) {
  const { pesi, spesi, bova, hestia } = results
  return [
    ['PESI', `${pesi.score} / class ${pesi.class}`],
    ['sPESI', `${spesi.score} (${spesi.risk})`],
    ['Bova', `${bova.score} / stage ${bova.stage}`],
    ['Hestia', hestia.positive ? `positive: ${hestia.positives.length}` : 'negative'],
    ['Wells', `${results.wells.score} (${results.wells.standardGroup})`],
    ['PERC', results.perc.ruledOut ? 'negative' : `${results.perc.failed.length} failed`],
    ['YEARS', `${results.years.criteriaCount} criteria / ${results.years.threshold}`],
    ['Geneva', `${results.revisedGeneva.standard} (${results.revisedGeneva.standardGroup})`],
    ['CPES', `${results.cpes.score}/6`],
    ['Shock index', results.shockIndex.value == null ? '—' : results.shockIndex.value.toFixed(2)],
  ]
}

function nextSteps(form, results) {
  if (!form.confirmed) {
    if (results.perc.ruledOut) {
      return [
        ['PERC negative', 'If pretest gestalt is <15%, all PERC criteria are satisfied and no further testing is required.'],
        ['No A-E category yet', 'AHA/ACC A-E categories apply after acute PE is confirmed.'],
      ]
    }
    if (form.dDimerFeu === '') {
      return [
        ['D-dimer or imaging required', 'Because PERC is not fully negative or pretest risk is not minimal, enter D-dimer or proceed to imaging if PE likely/high probability.'],
        ['Use YEARS or age-adjusted threshold', 'The app calculates both thresholds after D-dimer is entered.'],
      ]
    }
    return [
      [results.years.result, `YEARS threshold is ${results.years.threshold} μg/L FEU.`],
      [results.ageAdjustedDDimer.result, `Age-adjusted threshold is ${results.ageAdjustedDDimer.threshold} μg/L FEU.`],
      ['If PE is confirmed', 'Switch “Acute PE confirmed” to Yes to assign the AHA/ACC A-E category.'],
    ]
  }
  return [
    ['Most severe indicator wins', 'The AHA/ACC category is selected by the most severe clinical, laboratory, or imaging indicator present.'],
    ['Respiratory modifier', results.classification.respiratoryModifier ? 'R modifier is applied.' : 'R modifier not currently applied.'],
    ['Disposition is not automatic', 'This calculator summarizes risk category and component scores; management still depends on clinical context.'],
  ]
}

export default function Home() {
  const [form, setForm] = useState(initialState)
  const results = useMemo(() => calculateAll(form), [form])
  const steps = useMemo(() => nextSteps(form, results), [form, results])
  const category = results.classification.category

  return (
    <main className="page">
      <section className="hero">
        <div className="panel">
          <div className="eyebrow">2026 AHA/ACC/ACCP/ACEP/CHEST/SCAI/SHM/SIR/SVM/SVN</div>
          <h1>Stepwise acute PE risk calculator</h1>
          <p className="subtitle">
            A merged suspected-and-confirmed PE calculator that collects the minimum next data needed, computes Wells, PERC, YEARS, Geneva, PESI, sPESI, Bova, Hestia, CPES, and shock index, then maps confirmed PE to AHA/ACC category A-E with subcategories and respiratory modifier.
          </p>
          <div className="badge-row" style={{ marginTop: 18 }}>
            <span className="badge red"><HeartPulse size={14} /> Not medical advice</span>
            <span className="badge blue"><ClipboardList size={14} /> FEU D-dimer thresholds</span>
            <span className="badge green"><CheckCircle2 size={14} /> Static SPA</span>
          </div>
        </div>
        <div className="panel">
          <h3>How this is staged</h3>
          <div className="step-list">
            <div className="step-item"><span className="step-num">1</span><div><strong>Suspected PE</strong><span>Use PERC only when gestalt is &lt;15%; otherwise apply Wells/Geneva and D-dimer strategies.</span></div></div>
            <div className="step-item"><span className="step-num">2</span><div><strong>Confirmed PE</strong><span>Escalate first for cardiopulmonary failure, then incipient failure, then A/B/C severity.</span></div></div>
            <div className="step-item"><span className="step-num">3</span><div><strong>Category output</strong><span>Returns A, B1/B2, C1-C3, D1-D2, E1-E2, plus R when respiratory criteria are met.</span></div></div>
          </div>
        </div>
      </section>

      <section className="grid">
        <div className="stack">
          <Card title="1. PE status" icon={<Activity size={20} />} description="Start here. If PE is not yet confirmed, the app stays in diagnostic mode and does not force an A-E category.">
            <div className="toggle-grid">
              <Toggle label="Acute PE confirmed" hint="CTPA, V/Q/SPECT, angiography, or accepted diagnostic result." value={form.confirmed} onChange={(value) => setValue(setForm, 'confirmed', value)} />
              <Toggle label="Incidental/asymptomatic" hint="Subclinical PE found on imaging for another indication." value={form.incidentalAsymptomatic} onChange={(value) => setValue(setForm, 'incidentalAsymptomatic', value)} />
              <Toggle label="Symptomatic" hint="Symptoms or clinical suspicion of acute PE." value={form.symptomatic} onChange={(value) => setValue(setForm, 'symptomatic', value)} />
              <div className="field">
                <label>Anatomic extent</label>
                <select value={form.location} onChange={(event) => setValue(setForm, 'location', event.target.value)}>
                  <option value="subsegmental">Subsegmental, single or multiple</option>
                  <option value="segmentalOrProximal">Segmental or more proximal</option>
                </select>
              </div>
            </div>
          </Card>

          <Card title="2. Core vitals and patient factors" icon={<Activity size={20} />} description="These drive PERC, PESI/sPESI, Bova, respiratory modifier, and shock index.">
            <div className="field-grid">
              <NumberField label="Age" value={form.age} min="0" onChange={(value) => setValue(setForm, 'age', value)} />
              <NumberField label="Heart rate" value={form.heartRate} min="0" onChange={(value) => setValue(setForm, 'heartRate', value)} suffix="bpm" />
              <NumberField label="Systolic BP" value={form.systolicBp} min="0" onChange={(value) => setValue(setForm, 'systolicBp', value)} suffix="mm Hg" />
              <NumberField label="Respiratory rate" value={form.respiratoryRate} min="0" onChange={(value) => setValue(setForm, 'respiratoryRate', value)} suffix="/min" />
              <NumberField label="Temperature" value={form.temperatureC} min="25" onChange={(value) => setValue(setForm, 'temperatureC', value)} suffix="°C" />
              <NumberField label="O₂ saturation" value={form.oxygenSat} min="0" onChange={(value) => setValue(setForm, 'oxygenSat', value)} suffix="%" />
              <NumberField label="Supplemental O₂" value={form.oxygenLiters} min="0" onChange={(value) => setValue(setForm, 'oxygenLiters', value)} suffix="L/min" />
              <Choice label="Male" value={form.male} onChange={(value) => setValue(setForm, 'male', value)} />
              <Choice label="Altered mental status" value={form.alteredMentalStatus} onChange={(value) => setValue(setForm, 'alteredMentalStatus', value)} />
            </div>
          </Card>

          <Card title="3. Diagnostic rule-out inputs" icon={<ClipboardList size={20} />} description="For suspected PE: Wells, PERC, Revised Geneva, YEARS, and D-dimer thresholds.">
            <div className="toggle-grid">
              <Toggle label="Clinical signs of DVT" value={form.dvtSigns} onChange={(value) => setValue(setForm, 'dvtSigns', value)} hint="Leg swelling/pain with palpation; also a YEARS item." />
              <Toggle label="PE most likely diagnosis" value={form.peMostLikely} onChange={(value) => setValue(setForm, 'peMostLikely', value)} hint="Wells +3 and YEARS item." />
              <Toggle label="Immobilization/surgery" value={form.immobilizationOrSurgery} onChange={(value) => setValue(setForm, 'immobilizationOrSurgery', value)} hint="≥3 days immobilized or surgery in prior 4 weeks." />
              <Toggle label="Prior DVT/PE" value={form.previousVte} onChange={(value) => setValue(setForm, 'previousVte', value)} />
              <Toggle label="Hemoptysis" value={form.hemoptysis} onChange={(value) => setValue(setForm, 'hemoptysis', value)} hint="Wells/PERC/Geneva/YEARS." />
              <Toggle label="Estrogen use" value={form.estrogenUse} onChange={(value) => setValue(setForm, 'estrogenUse', value)} hint="PERC criterion." />
              <Toggle label="Unilateral leg swelling" value={form.unilateralLegSwelling} onChange={(value) => setValue(setForm, 'unilateralLegSwelling', value)} hint="PERC criterion." />
              <Toggle label="Recent surgery/trauma hospitalization" value={form.recentSurgeryOrTrauma} onChange={(value) => setValue(setForm, 'recentSurgeryOrTrauma', value)} hint="PERC criterion." />
              <Toggle label="Lower limb pain" value={form.unilateralLowerLimbPain} onChange={(value) => setValue(setForm, 'unilateralLowerLimbPain', value)} hint="Revised Geneva." />
              <Toggle label="Deep vein palpation pain + edema" value={form.lowerLimbPainOnPalpationAndUnilateralEdema} onChange={(value) => setValue(setForm, 'lowerLimbPainOnPalpationAndUnilateralEdema', value)} hint="Revised Geneva." />
              <Toggle label="Lower limb GA surgery/fracture" value={form.recentLowerLimbSurgeryOrFracture} onChange={(value) => setValue(setForm, 'recentLowerLimbSurgeryOrFracture', value)} hint="Within 1 month, Geneva." />
              <div className="field">
                <label>D-dimer FEU</label>
                <input type="number" value={form.dDimerFeu} onChange={(event) => setValue(setForm, 'dDimerFeu', event.target.value === '' ? '' : Number(event.target.value))} placeholder="μg/L FEU" />
              </div>
            </div>
          </Card>

          <Card title="4. Confirmed PE severity inputs" icon={<HeartPulse size={20} />} description="These determine B versus C and C1-C3, plus Bova, Hestia, and CPES.">
            <div className="toggle-grid">
              <Toggle label="Cancer" value={form.cancer} onChange={(value) => setValue(setForm, 'cancer', value)} />
              <Toggle label="Heart failure" value={form.heartFailure} onChange={(value) => setValue(setForm, 'heartFailure', value)} />
              <Toggle label="Chronic lung disease" value={form.chronicLungDisease} onChange={(value) => setValue(setForm, 'chronicLungDisease', value)} />
              <Toggle label="Chronic cardiopulmonary disease" value={form.chronicCardiopulmonaryDisease} onChange={(value) => setValue(setForm, 'chronicCardiopulmonaryDisease', value)} />
              <Toggle label="RV dysfunction" value={form.rvDysfunction} onChange={(value) => setValue(setForm, 'rvDysfunction', value)} hint="CT or echo." />
              <Toggle label="Troponin elevated" value={form.troponinElevated} onChange={(value) => setValue(setForm, 'troponinElevated', value)} />
              <Toggle label="BNP elevated" value={form.bnpElevated} onChange={(value) => setValue(setForm, 'bnpElevated', value)} />
              <Toggle label="Saddle PE" value={form.saddlePe} onChange={(value) => setValue(setForm, 'saddlePe', value)} hint="CPES central thrombus burden." />
              <Toggle label="Concomitant DVT" value={form.concomitantDvt} onChange={(value) => setValue(setForm, 'concomitantDvt', value)} />
              <Toggle label="Pregnant" value={form.pregnant} onChange={(value) => setValue(setForm, 'pregnant', value)} hint="Hestia positive; use pregnancy-adapted YEARS diagnostically." />
            </div>
          </Card>

          <Card title="5. Hemodynamic and respiratory escalation" icon={<AlertTriangle size={20} />} description="These trump lower categories because the AHA/ACC framework uses the most severe indicator.">
            <div className="toggle-grid">
              <Toggle label="Transient hypotension" value={form.transientHypotension} onChange={(value) => setValue(setForm, 'transientHypotension', value)} hint="SBP <90 or drop >40, <15 min or responds to fluids." />
              <Toggle label="Hypoperfusion/end-organ dysfunction" value={form.hypoperfusion} onChange={(value) => setValue(setForm, 'hypoperfusion', value)} hint="Lactate >2, AKI, oliguria, mental status, low CI/MAP, SCAI B/C." />
              <Toggle label="Persistent/recurrent hypotension" value={form.persistentHypotension || form.recurrentHypotension} onChange={(value) => { setValue(setForm, 'persistentHypotension', value); setValue(setForm, 'recurrentHypotension', value) }} hint="Cardiopulmonary failure E1." />
              <Toggle label="Cardiogenic shock" value={form.cardiogenicShock} onChange={(value) => setValue(setForm, 'cardiogenicShock', value)} />
              <Toggle label="Refractory shock" value={form.refractoryShock} onChange={(value) => setValue(setForm, 'refractoryShock', value)} hint="SCAI D-E." />
              <Toggle label="Cardiac arrest" value={form.cardiacArrest} onChange={(value) => setValue(setForm, 'cardiacArrest', value)} />
              <Toggle label="Nonrebreather" value={form.nonRebreather} onChange={(value) => setValue(setForm, 'nonRebreather', value)} hint="D respiratory modifier." />
              <Toggle label="Positive-pressure ventilation" value={form.positivePressureVentilation} onChange={(value) => setValue(setForm, 'positivePressureVentilation', value)} hint="E respiratory modifier." />
            </div>
          </Card>

          <Card title="6. Hestia hospitalization criteria" icon={<ClipboardList size={20} />} description="Any positive Hestia criterion argues against low-risk outpatient classification.">
            <div className="toggle-grid">
              <Toggle label="Unstable" value={form.hemodynamicallyUnstable} onChange={(value) => setValue(setForm, 'hemodynamicallyUnstable', value)} />
              <Toggle label="Thrombolysis/embolectomy needed" value={form.thrombolysisOrEmbolectomyNeeded} onChange={(value) => setValue(setForm, 'thrombolysisOrEmbolectomyNeeded', value)} />
              <Toggle label="Active bleeding/high risk" value={form.activeBleedingOrHighRisk} onChange={(value) => setValue(setForm, 'activeBleedingOrHighRisk', value)} />
              <Toggle label=">24h oxygen needed" value={form.oxygenMoreThan24Hours} onChange={(value) => setValue(setForm, 'oxygenMoreThan24Hours', value)} />
              <Toggle label="PE while anticoagulated" value={form.peDuringAnticoagulation} onChange={(value) => setValue(setForm, 'peDuringAnticoagulation', value)} />
              <Toggle label="Severe pain IV meds >24h" value={form.severePainIvMeds} onChange={(value) => setValue(setForm, 'severePainIvMeds', value)} />
              <Toggle label="Medical/social admission reason" value={form.medicalOrSocialAdmissionReason} onChange={(value) => setValue(setForm, 'medicalOrSocialAdmissionReason', value)} />
              <Toggle label="CrCl <30" value={form.crClUnder30} onChange={(value) => setValue(setForm, 'crClUnder30', value)} />
              <Toggle label="Severe liver impairment" value={form.severeLiverImpairment} onChange={(value) => setValue(setForm, 'severeLiverImpairment', value)} />
              <Toggle label="History of HIT" value={form.historyOfHit} onChange={(value) => setValue(setForm, 'historyOfHit', value)} />
            </div>
          </Card>
        </div>

        <aside className="result-card card">
          <div className="result-header">
            <div className="eyebrow" style={{ color: '#fca5a5' }}>Current output</div>
            <div className="category">{category}</div>
            <p>{results.classification.label}</p>
          </div>
          <div className="result-body">
            {!form.confirmed ? <div className="alert">AHA/ACC A-E classification is intentionally withheld until acute PE is confirmed. Use the diagnostic guidance below for suspected PE.</div> : null}
            {results.classification.respiratoryModifier ? <div className="callout">Respiratory modifier <strong>R</strong> is applied based on oxygenation/ventilatory criteria for the current base category.</div> : null}
            <div className="score-grid">
              {scoreText(results).map(([name, value]) => (
                <div className="score-box" key={name}>
                  <div className="name">{name}</div>
                  <div className="value">{value}</div>
                </div>
              ))}
            </div>
            <h3>Next required information</h3>
            <div className="step-list">
              {steps.map(([title, detail], index) => <div className="step-item" key={title}><span className="step-num">{index + 1}</span><div><strong>{title}</strong><span>{detail}</span></div></div>)}
            </div>
            <div className="kv"><span>YEARS threshold</span><strong>{results.years.threshold} μg/L FEU</strong></div>
            <div className="kv"><span>Age-adjusted D-dimer</span><strong>{results.ageAdjustedDDimer.threshold} μg/L FEU</strong></div>
            <button type="button" className="toggle" onClick={() => setForm(initialState)} style={{ minHeight: 0, textAlign: 'center' }}><RotateCcw size={14} /> Reset example</button>
            <div className="footer">
              Based on the 2026 AHA/ACC/ACCP/ACEP/CHEST/SCAI/SHM/SIR/SVM/SVN acute PE guideline tables/figure supplied by email. The app is a cognitive aid; it does not replace clinical judgment, local protocols, or specialist consultation.
            </div>
          </div>
        </aside>
      </section>
    </main>
  )
}
