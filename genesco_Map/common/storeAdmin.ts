/** Admin-only store management is tied to the signed-in username, not a UI role label.
 * Fail closed when the authenticated username is absent or cannot be verified.
 */
export interface OpenSearchAuthIdentity {
  user_name?: unknown;
}

export const isStoreAdminUser = (authInfo: unknown): boolean =>
  typeof authInfo === 'object' &&
  authInfo !== null &&
  (authInfo as OpenSearchAuthIdentity).user_name === 'admin';
