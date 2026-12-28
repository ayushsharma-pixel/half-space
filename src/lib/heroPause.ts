export interface HeroVisibilityState {
  offScreen: boolean;
  tabHidden: boolean;
}

export function shouldPauseHero({ offScreen, tabHidden }: HeroVisibilityState): boolean {
  return offScreen || tabHidden;
}
