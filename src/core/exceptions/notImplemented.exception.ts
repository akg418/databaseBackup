export class NotImplementedException extends Error {
  constructor(feature: string) {
    super(`${feature} not implemented`);
  }
}