/**
 * `T`, whose optional props also take `undefined`, so a caller can pass on a
 * prop it may not have been given under `exactOptionalPropertyTypes` too.
 * Core's types leave `undefined` out of their optional props.
 */
export type Forwardable<T> = { [K in keyof T]: {} extends Pick<T, K> ? T[K] | undefined : T[K] }

/** `Partial<T>`, whose props also take `undefined`. */
export type Optional<T> = { [K in keyof T]?: T[K] | undefined }
