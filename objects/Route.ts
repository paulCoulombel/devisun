import { BuildRouteProps, ConstructorRouteProps } from './type'

export class Route {
  drivingDistanceInKm: number
  drivingTimeInMinutes: number
  timeOnSite: number
  routePricePerKm: number

  private constructor({
    drivingDistanceInKm,
    drivingTimeInMinutes,
    timeOnSite,
    routePricePerKm,
  }: ConstructorRouteProps) {
    this.drivingDistanceInKm = drivingDistanceInKm
    this.timeOnSite = timeOnSite
    this.drivingTimeInMinutes = drivingTimeInMinutes
    this.routePricePerKm = routePricePerKm
  }

  public static async build({
    drivingDistanceInKm,
    drivingTimeInMinutes,
    timeOnSite,
    routePricePerKm,
  }: BuildRouteProps) {
    const route = new Route({
      drivingDistanceInKm,
      drivingTimeInMinutes,
      timeOnSite,
      routePricePerKm,
    })
    return route
  }

  /**
    @brief Calculate the price of the drive
    @return Drive price
    */
  calculateEquipmentPrice(): number {
    const NUMBER_OF_HOURS_IN_A_DAY = 8
    const NUMBER_OF_PEOPLE_ON_SITE = 2
    const NUMBER_OF_MINUTES_IN_ONE_HOUR = 60
    const constructionDuration = Math.ceil(
      this.timeOnSite /
        (NUMBER_OF_MINUTES_IN_ONE_HOUR *
          NUMBER_OF_PEOPLE_ON_SITE *
          NUMBER_OF_HOURS_IN_A_DAY -
          this.drivingTimeInMinutes),
    ) // in days
    return (
      this.routePricePerKm * this.drivingDistanceInKm * constructionDuration * 2 // back and forth
    )
  }

  /**
    @brief Calculate the drive time
    
    @return Drive time
    */
  calculateTimeSpentOnWorkShop(): number {
    const NUMBER_OF_HOURS_IN_A_DAY = 8
    const NUMBER_OF_PEOPLE_ON_SITE = 2
    const NUMBER_OF_MINUTES_IN_ONE_HOUR = 60
    const constructionDuration = Math.ceil(
      this.timeOnSite /
        (NUMBER_OF_MINUTES_IN_ONE_HOUR *
          NUMBER_OF_PEOPLE_ON_SITE *
          NUMBER_OF_HOURS_IN_A_DAY -
          this.drivingTimeInMinutes),
    ) // in days
    return constructionDuration * 2 * this.drivingTimeInMinutes // For two people, the time for back driving is not payed by organization
  }
}
