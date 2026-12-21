import {
  describe,
  it,
  expect
} from 'vitest'

import {
  UnitConverter
} from '../../../../../engine/core/spatial/UnitConverter'

describe('UnitConverter', () => {

  it('should convert degrees to radians', () => {
    expect(
      UnitConverter.degreesToRadians(180)
    ).toBeCloseTo(Math.PI)
  })

  it('should convert radians to degrees', () => {
    expect(
      UnitConverter.radiansToDegrees(Math.PI)
    ).toBeCloseTo(180)
  })

  it('should convert 90 degrees to radians', () => {
    expect(
      UnitConverter.degreesToRadians(90)
    ).toBeCloseTo(Math.PI / 2)
  })

  it('should convert feet to meters', () => {
    expect(
      UnitConverter.feetToMeters(40)
    ).toBeCloseTo(12.192)
  })

  it('should convert meters to feet', () => {
    expect(
      UnitConverter.metersToFeet(12.192)
    ).toBeCloseTo(40)
  })

  it('should convert meters to millimeters', () => {
    expect(
      UnitConverter.metersToMillimeters(2.5)
    ).toBe(2500)
  })

  it('should convert millimeters to meters', () => {
    expect(
      UnitConverter.millimetersToMeters(2500)
    ).toBe(2.5)
  })

  it('should convert meters to centimeters', () => {
    expect(
      UnitConverter.metersToCentimeters(2)
    ).toBe(200)
  })

  it('should convert centimeters to meters', () => {
    expect(
      UnitConverter.centimetersToMeters(250)
    ).toBe(2.5)
  })

  it('should convert kilograms to tonnes', () => {
    expect(
      UnitConverter.kilogramsToTonnes(30000)
    ).toBe(30)
  })

  it('should convert tonnes to kilograms', () => {
    expect(
      UnitConverter.tonnesToKilograms(30)
    ).toBe(30000)
  })

  it('should convert meters per second to km/h', () => {
    expect(
      UnitConverter
        .metersPerSecondToKilometersPerHour(10)
    ).toBeCloseTo(36)
  })

  it('should convert km/h to meters per second', () => {
    expect(
      UnitConverter
        .kilometersPerHourToMetersPerSecond(36)
    ).toBeCloseTo(10)
  })

  it('should convert seconds to milliseconds', () => {
    expect(
      UnitConverter.secondsToMilliseconds(5)
    ).toBe(5000)
  })

  it('should convert milliseconds to seconds', () => {
    expect(
      UnitConverter.millisecondsToSeconds(5000)
    ).toBe(5)
  })

  it('should convert hours to seconds', () => {
    expect(
      UnitConverter.hoursToSeconds(24)
    ).toBe(86400)
  })

  it('should convert seconds to hours', () => {
    expect(
      UnitConverter.secondsToHours(86400)
    ).toBe(24)
  })

  it('should preserve values after round-trip conversion', () => {
    const original = 123.456

    const converted =
      UnitConverter.feetToMeters(
        UnitConverter.metersToFeet(original)
      )

    expect(converted).toBeCloseTo(original)
  })

})
