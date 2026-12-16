/** A rule of the domain was broken. The API answers it with 400 and the message. */
export class DomainError extends Error {
  override name = "DomainError";
}
