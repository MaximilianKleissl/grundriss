export function createConfigFragment(...floors: string[]): any {
  const config: any = {
    floors: {},
    furniture: {},
    labels: {},
    windows: {},
    doors: {},
    interiorViews: {},
  };
  ['floors', 'furniture', 'labels', 'windows', 'doors'].forEach(section => {
    floors.forEach(floor => {
      config[section][floor] = [];
    });
  });
  return config;
}
