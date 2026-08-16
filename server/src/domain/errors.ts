export class ExternalApiError extends Error {
  constructor(message: string, public override readonly cause?: unknown) { super(message); this.name = "ExternalApiError"; }
}

export class XmlParseError extends Error {
  constructor(message: string, public override readonly cause?: unknown) { super(message); this.name = "XmlParseError"; }
}

export class TransformationError extends Error {
  constructor(message: string) { super(message); this.name = "TransformationError"; }
}

export class DatastoreError extends Error {
  constructor(message: string, public override readonly cause?: unknown) { super(message); this.name = "DatastoreError"; }
}
