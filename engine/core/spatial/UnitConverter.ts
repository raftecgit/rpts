export class UnitConverter {

  public static degreesToRadians(
    degrees: number
  ): number {

    return degrees * Math.PI / 180

  }

  public static radiansToDegrees(
    radians: number
  ): number {

    return radians * 180 / Math.PI

  }

  public static metersToFeet(
    meters: number
  ): number {

    return meters / 0.3048

  }

  public static feetToMeters(
    feet: number
  ): number {

    return feet * 0.3048

  }

  public static metersToMillimeters(
    meters: number
  ): number {

    return meters * 1000

  }

  public static millimetersToMeters(
    millimeters: number
  ): number {

    return millimeters / 1000

  }

  public static metersToCentimeters(
    meters: number
  ): number {

    return meters * 100

  }

  public static centimetersToMeters(
    centimeters: number
  ): number {

    return centimeters / 100

  }

  public static kilogramsToTonnes(
    kilograms: number
  ): number {

    return kilograms / 1000

  }

  public static tonnesToKilograms(
    tonnes: number
  ): number {

    return tonnes * 1000

  }

  public static metersPerSecondToKilometersPerHour(
    speed: number
  ): number {

    return speed * 3.6

  }

  public static kilometersPerHourToMetersPerSecond(
    speed: number
  ): number {

    return speed / 3.6

  }

  public static secondsToMilliseconds(
    seconds: number
  ): number {

    return seconds * 1000

  }

  public static millisecondsToSeconds(
    milliseconds: number
  ): number {

    return milliseconds / 1000

  }

  public static hoursToSeconds(
    hours: number
  ): number {

    return hours * 3600

  }

  public static secondsToHours(
    seconds: number
  ): number {

    return seconds / 3600

  }

}
