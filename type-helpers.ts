export type Tuple<
  N extends number,
  T,
  R extends T[] = [],
> = R['length'] extends N ? R : Tuple<N, T, [...R, T]>

type IsRequiredKey<T, K extends keyof any> = K extends keyof T
  ? {} extends Pick<T, K>
    ? false
    : true
  : false

type Keys<U> = U extends unknown ? keyof U : never

type UnionToIntersectionWithDiscriminant<U, D extends Keys<U>> = {
  // The discriminant key's type is the union of all possible values
  [K in D]: U extends { [P in D]: infer V } ? V : never
} & {
  // Every other key is intersected, preserving optionality
  [K in Exclude<Keys<U>, D>]: IsRequiredKey<U, K> extends true
    ? U extends { [P in K]: infer V }
      ? V
      : never
    : U extends { [P in K]?: infer V }
      ? V
      : never
}

/**
 * This type helper flattens the provided field (transforming the union to an intersection.)
 *   @param T The object type containing the field to flatten
 *   @param K The key of the field to flatten
 *   @param D Every key that changes type between the union members (including the discriminant key)
 */
export type FlattenField<T, K extends keyof T, D extends Keys<T[K]>> = Omit<
  T,
  K
> & { [P in K]: UnionToIntersectionWithDiscriminant<T[P], D> }
