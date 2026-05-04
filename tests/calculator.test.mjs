import test from 'node:test'
import assert from 'node:assert/strict'
import {
  calculateWells,
  calculatePerc,
  calculateYears,
  calculatePesi,
  calculateSPesi,
  calculateBova,
  calculateHestia,
  classifyAcutePE,
} from '../src/lib/calculator.js'

test('Wells, PERC, and YEARS produce diagnostic guidance with minimum inputs', () => {
  assert.equal(
    calculateWells({ dvtSigns: true, peMostLikely: true, hrOver100: true, immobilizationOrSurgery: false, previousVte: false, hemoptysis: false, cancer: false }).score,
    7.5,
  )
  assert.equal(calculateWells({ dvtSigns: false, peMostLikely: false, hrOver100: false, immobilizationOrSurgery: false, previousVte: false, hemoptysis: false, cancer: false }).standardGroup, 'low')
  assert.equal(calculatePerc({ ageUnder50: true, hrUnder100: true, oxygenSatAtLeast95: true, noHemoptysis: true, noEstrogenUse: true, noPriorVte: true, noUnilateralLegSwelling: true, noRecentSurgeryOrTrauma: true }).ruledOut, true)
  assert.equal(calculateYears({ dvtSigns: false, hemoptysis: false, peMostLikely: false, dDimerFeu: 900 }).result, 'PE excluded by YEARS')
  assert.equal(calculateYears({ dvtSigns: true, hemoptysis: false, peMostLikely: false, dDimerFeu: 900 }).result, 'Imaging indicated by YEARS')
})

test('PESI, sPESI, Bova, and Hestia severity scores classify low versus elevated risk', () => {
  const low = {
    age: 42,
    male: false,
    cancer: false,
    heartFailure: false,
    chronicLungDisease: false,
    chronicCardiopulmonaryDisease: false,
    heartRate: 84,
    systolicBp: 122,
    respiratoryRate: 18,
    temperatureC: 37,
    alteredMentalStatus: false,
    oxygenSat: 98,
    troponinElevated: false,
    rvDysfunction: false,
  }
  assert.deepEqual(calculatePesi(low), { score: 42, class: 'I', lowRisk: true })
  assert.deepEqual(calculateSPesi(low), { score: 0, risk: 'low', lowRisk: true })
  assert.deepEqual(calculateBova(low), { score: 0, stage: 'I', lowClinicalSeverity: true })
  assert.equal(calculateHestia({}).positive, false)

  const high = { ...low, age: 84, cancer: true, heartRate: 118, systolicBp: 94, oxygenSat: 88, troponinElevated: true, rvDysfunction: true }
  assert.equal(calculatePesi(high).class, 'V')
  assert.equal(calculateSPesi(high).risk, 'high')
  assert.equal(calculateBova(high).stage, 'III')
})

test('AHA/ACC A-E PE categories use the most severe available indicator and respiratory modifiers', () => {
  assert.equal(classifyAcutePE({ confirmed: true, incidentalAsymptomatic: true }).category, 'A')
  assert.equal(classifyAcutePE({ confirmed: true, symptomatic: true, location: 'subsegmental', lowClinicalSeverity: true }).category, 'B1')
  assert.equal(classifyAcutePE({ confirmed: true, symptomatic: true, location: 'segmentalOrProximal', elevatedClinicalSeverity: true, rvDysfunction: true, biomarkerElevated: false, oxygenSat: 88 }).category, 'C2R')
  assert.equal(classifyAcutePE({ confirmed: true, transientHypotension: true, hypoperfusion: false, oxygenLiters: 8 }).category, 'D1R')
  assert.equal(classifyAcutePE({ confirmed: true, refractoryShock: true, positivePressureVentilation: true }).category, 'E2R')
})
