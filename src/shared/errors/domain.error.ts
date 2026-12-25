/** What went wrong, in the words of the business. `DomainErrorFilter` turns it into an HTTP status. */
export abstract class DomainError extends Error {}

export class NotFoundError extends DomainError {}

/** The request is valid, but clashes with what is already stored. */
export class ConflictError extends DomainError {}
