const yes = (value) => value === true
const number = (value, fallback = 0) => Number.isFinite(Number(value)) ? Number(value) : fallback

export function calculateWells(input = {}) {
  const score =
    (yes(input.dvtSigns) ? 3 : 0) +
    (yes(input.peMostLikely) ? 3 : 0) +
    (yes(input.hrOver100) || number(input.heartRate) > 100 ? 1.5 : 0) +
    (yes(input.immobilizationOrSurgery) ? 1.5 : 0) +
    (yes(input.previousVte) ? 1.5 : 0) +
    (yes(input.hemoptysis) ? 1 : 0) +
    (yes(input.cancer) ? 1 : 0)

  const standardGroup = score < 2 ? 'low' : score <= 6 ? 'moderate' : 'high'
  const modifiedGroup = score > 4 ? 'PE likely' : 'PE unlikely'

  return { score, standardGroup, modifiedGroup }
}

export function calculatePerc(input = {}) {
  const criteria = [
    ['Age <50 years', yes(input.ageUnder50)],
    ['Heart rate <100 bpm', yes(input.hrUnder100)],
    ['Oxyhemoglobin saturation ≥95%', yes(input.oxygenSatAtLeast95)],
    ['No hemoptysis', yes(input.noHemoptysis)],
    ['No estrogen use', yes(input.noEstrogenUse)],
    ['No prior DVT or PE', yes(input.noPriorVte)],
    ['No unilateral leg swelling', yes(input.noUnilateralLegSwelling)],
    ['No surgery/trauma requiring hospitalization within 4 weeks', yes(input.noRecentSurgeryOrTrauma)],
  ]
  const failed = criteria.filter(([, met]) => !met).map(([label]) => label)
  return { ruledOut: failed.length === 0, failed, criteria }
}

export function calculateRevisedGeneva(input = {}) {
  const heartRate = number(input.heartRate)
  const standard =
    (number(input.age) > 65 ? 1 : 0) +
    (yes(input.previousVte) ? 3 : 0) +
    (yes(input.recentLowerLimbSurgeryOrFracture) ? 2 : 0) +
    (yes(input.activeCancer) || yes(input.cancer) ? 2 : 0) +
    (yes(input.unilateralLowerLimbPain) ? 3 : 0) +
    (yes(input.hemoptysis) ? 2 : 0) +
    (heartRate >= 75 && heartRate <= 94 ? 3 : 0) +
    (heartRate >= 95 ? 5 : 0) +
    (yes(input.lowerLimbPainOnPalpationAndUnilateralEdema) ? 4 : 0)

  const simplified =
    (number(input.age) > 65 ? 1 : 0) +
    (yes(input.previousVte) ? 1 : 0) +
    (yes(input.recentLowerLimbSurgeryOrFracture) ? 1 : 0) +
    (yes(input.activeCancer) || yes(input.cancer) ? 1 : 0) +
    (yes(input.unilateralLowerLimbPain) ? 1 : 0) +
    (yes(input.hemoptysis) ? 1 : 0) +
    (heartRate >= 75 ? 1 : 0) +
    (yes(input.lowerLimbPainOnPalpationAndUnilateralEdema) ? 1 : 0)

  const standardGroup = standard <= 3 ? 'low' : standard <= 10 ? 'intermediate' : 'high'
  const simplifiedGroup = simplified <= 1 ? 'low' : simplified <= 4 ? 'intermediate' : 'high'
  const simplifiedBinary = simplified <= 2 ? 'unlikely' : 'likely'
  return { standard, simplified, standardGroup, simplifiedGroup, simplifiedBinary }
}

export function calculateYears(input = {}) {
  const criteria = [yes(input.dvtSigns), yes(input.hemoptysis), yes(input.peMostLikely)]
  const criteriaCount = criteria.filter(Boolean).length
  const threshold = criteriaCount === 0 ? 1000 : 500
  const dDimerFeu = number(input.dDimerFeu, NaN)
  const result = Number.isFinite(dDimerFeu)
    ? dDimerFeu < threshold
      ? 'PE excluded by YEARS'
      : 'Imaging indicated by YEARS'
    : 'D-dimer required'
  return { criteriaCount, threshold, dDimerFeu, result }
}

export function calculateAgeAdjustedDDimer(input = {}) {
  const age = number(input.age)
  const threshold = age > 50 ? age * 10 : 500
  const dDimerFeu = number(input.dDimerFeu, NaN)
  const result = Number.isFinite(dDimerFeu)
    ? dDimerFeu < threshold
      ? 'PE excluded by age-adjusted D-dimer'
      : 'Imaging indicated by age-adjusted D-dimer'
    : 'D-dimer required'
  return { threshold, dDimerFeu, result }
}

export function calculatePesi(input = {}) {
  const age = number(input.age)
  const score =
    age +
    (yes(input.male) ? 10 : 0) +
    (yes(input.cancer) ? 30 : 0) +
    (yes(input.heartFailure) ? 10 : 0) +
    (yes(input.chronicLungDisease) ? 10 : 0) +
    (number(input.heartRate) >= 110 ? 20 : 0) +
    (number(input.systolicBp) < 100 && number(input.systolicBp) > 0 ? 30 : 0) +
    (number(input.respiratoryRate) >= 30 ? 20 : 0) +
    (number(input.temperatureC, 37) < 36 ? 20 : 0) +
    (yes(input.alteredMentalStatus) ? 60 : 0) +
    (number(input.oxygenSat, 100) < 90 ? 20 : 0)

  const klass = score <= 65 ? 'I' : score <= 85 ? 'II' : score <= 105 ? 'III' : score <= 125 ? 'IV' : 'V'
  return { score, class: klass, lowRisk: score <= 85 }
}

export function calculateSPesi(input = {}) {
  const score =
    (number(input.age) > 80 ? 1 : 0) +
    (yes(input.cancer) ? 1 : 0) +
    (yes(input.chronicCardiopulmonaryDisease) || yes(input.heartFailure) || yes(input.chronicLungDisease) ? 1 : 0) +
    (number(input.systolicBp) < 100 && number(input.systolicBp) > 0 ? 1 : 0) +
    (number(input.heartRate) >= 110 ? 1 : 0) +
    (number(input.oxygenSat, 100) < 90 ? 1 : 0)
  return { score, risk: score === 0 ? 'low' : 'high', lowRisk: score === 0 }
}

export function calculateBova(input = {}) {
  const score =
    (number(input.systolicBp) >= 90 && number(input.systolicBp) <= 100 ? 2 : 0) +
    (yes(input.troponinElevated) ? 2 : 0) +
    (yes(input.rvDysfunction) ? 2 : 0) +
    (number(input.heartRate) >= 110 ? 1 : 0)
  const stage = score <= 2 ? 'I' : score <= 4 ? 'II' : 'III'
  return { score, stage, lowClinicalSeverity: score <= 4 }
}

export function calculateHestia(input = {}) {
  const criteria = [
    ['Hemodynamically unstable', yes(input.hemodynamicallyUnstable)],
    ['Thrombolysis or embolectomy necessary', yes(input.thrombolysisOrEmbolectomyNeeded)],
    ['Active bleeding or high bleeding risk', yes(input.activeBleedingOrHighRisk)],
    ['Requires >24 hours of oxygen to maintain saturation >90%', yes(input.oxygenMoreThan24Hours)],
    ['PE diagnosed during anticoagulant treatment', yes(input.peDuringAnticoagulation)],
    ['Severe pain requiring IV medication >24 hours', yes(input.severePainIvMeds)],
    ['Medical/social reason for hospitalization >24 hours', yes(input.medicalOrSocialAdmissionReason)],
    ['Creatinine clearance <30 mL/min', yes(input.crClUnder30)],
    ['Severe liver impairment', yes(input.severeLiverImpairment)],
    ['Pregnant', yes(input.pregnant)],
    ['History of HIT', yes(input.historyOfHit)],
  ]
  const positives = criteria.filter(([, positive]) => positive).map(([label]) => label)
  return { positive: positives.length > 0, positives, negative: positives.length === 0 }
}

export function calculateCpes(input = {}) {
  const score =
    (yes(input.troponinElevated) ? 1 : 0) +
    (yes(input.bnpElevated) ? 1 : 0) +
    (yes(input.moderateSevereRvDysfunction) || yes(input.rvDysfunction) ? 1 : 0) +
    (yes(input.saddlePe) ? 1 : 0) +
    (yes(input.concomitantDvt) ? 1 : 0) +
    (number(input.heartRate) >= 100 ? 1 : 0)
  return { score, risk: score >= 6 ? 'higher risk for normotensive shock' : 'lower risk for normotensive shock' }
}

export function calculateShockIndex(input = {}) {
  const systolicBp = number(input.systolicBp)
  const heartRate = number(input.heartRate)
  const value = systolicBp > 0 ? heartRate / systolicBp : null
  return { value, elevated: value != null ? value >= 1 : false }
}

export function deriveClinicalSeverity(input = {}) {
  const pesi = calculatePesi(input)
  const spesi = calculateSPesi(input)
  const bova = calculateBova(input)
  const hestia = calculateHestia(input)
  const elevated = !pesi.lowRisk || !spesi.lowRisk || !bova.lowClinicalSeverity || hestia.positive || yes(input.elevatedClinicalSeverity)
  const low = !elevated && (pesi.lowRisk || spesi.lowRisk || bova.lowClinicalSeverity || hestia.negative || yes(input.lowClinicalSeverity))
  return { elevated, low, pesi, spesi, bova, hestia }
}

export function hasRespiratoryModifier(input = {}, baseCategory = '') {
  if (baseCategory.startsWith('E')) return yes(input.positivePressureVentilation) || yes(input.hypoxemicRespiratoryFailure) || yes(input.ventilatoryFailure)
  if (baseCategory.startsWith('D')) return number(input.oxygenLiters) > 6 || yes(input.nonRebreather) || yes(input.approachingVentilatorySupport)
  return number(input.oxygenSat, 100) < 90 || number(input.respiratoryRate) >= 30 || number(input.oxygenLiters) > 0 || yes(input.supplementalOxygen)
}

export function classifyAcutePE(input = {}) {
  if (!yes(input.confirmed)) {
    return { category: 'No A-E category', label: 'AHA/ACC category requires confirmed acute PE' }
  }

  let base = ''
  let label = ''

  if (yes(input.cardiacArrest) || yes(input.refractoryShock)) {
    base = 'E2'
    label = 'Refractory cardiogenic shock or cardiac arrest'
  } else if (yes(input.persistentHypotension) || yes(input.recurrentHypotension) || yes(input.cardiogenicShock)) {
    base = 'E1'
    label = 'Recurrent or persistent hypotension with cardiogenic shock'
  } else if (yes(input.hypoperfusion) || yes(input.normotensiveShock)) {
    base = 'D2'
    label = 'Normotensive shock / hypoperfusion or end-organ dysfunction'
  } else if (yes(input.transientHypotension)) {
    base = 'D1'
    label = 'Transient hypotension responsive to fluids or short-lived'
  } else if (yes(input.incidentalAsymptomatic) || !yes(input.symptomatic)) {
    base = 'A'
    label = 'Subclinical: incidental and asymptomatic PE'
  } else {
    const severity = deriveClinicalSeverity(input)
    const rvAbnormal = yes(input.rvDysfunction)
    const biomarkerAbnormal = yes(input.biomarkerElevated) || yes(input.troponinElevated) || yes(input.bnpElevated)
    if (severity.elevated) {
      if (rvAbnormal && biomarkerAbnormal) {
        base = 'C3'
        label = 'Symptomatic PE, elevated severity, abnormal RV and biomarker'
      } else if (rvAbnormal || biomarkerAbnormal) {
        base = 'C2'
        label = 'Symptomatic PE, elevated severity, abnormal RV or biomarker'
      } else {
        base = 'C1'
        label = 'Symptomatic PE, elevated severity, normal RV and biomarkers'
      }
    } else {
      base = input.location === 'subsegmental' ? 'B1' : 'B2'
      label = base === 'B1'
        ? 'Symptomatic PE, low severity, subsegmental PE'
        : 'Symptomatic PE, low severity, segmental or more proximal PE'
    }
  }

  const modifier = hasRespiratoryModifier(input, base) ? 'R' : ''
  return { category: `${base}${modifier}`, baseCategory: base, respiratoryModifier: Boolean(modifier), label }
}

export function calculateAll(input = {}) {
  const wells = calculateWells({
    ...input,
    hrOver100: number(input.heartRate) > 100 || yes(input.hrOver100),
  })
  const perc = calculatePerc({
    ageUnder50: number(input.age) > 0 ? number(input.age) < 50 : yes(input.ageUnder50),
    hrUnder100: number(input.heartRate) > 0 ? number(input.heartRate) < 100 : yes(input.hrUnder100),
    oxygenSatAtLeast95: number(input.oxygenSat) > 0 ? number(input.oxygenSat) >= 95 : yes(input.oxygenSatAtLeast95),
    noHemoptysis: !yes(input.hemoptysis),
    noEstrogenUse: !yes(input.estrogenUse),
    noPriorVte: !yes(input.previousVte),
    noUnilateralLegSwelling: !yes(input.unilateralLegSwelling),
    noRecentSurgeryOrTrauma: !yes(input.recentSurgeryOrTrauma),
  })
  const years = calculateYears(input)
  const ageAdjustedDDimer = calculateAgeAdjustedDDimer(input)
  const revisedGeneva = calculateRevisedGeneva(input)
  const severity = deriveClinicalSeverity(input)
  const cpes = calculateCpes(input)
  const shockIndex = calculateShockIndex(input)
  const classification = classifyAcutePE({
    ...input,
    lowClinicalSeverity: severity.low,
    elevatedClinicalSeverity: severity.elevated,
  })
  return { wells, perc, years, ageAdjustedDDimer, revisedGeneva, ...severity, cpes, shockIndex, classification }
}
