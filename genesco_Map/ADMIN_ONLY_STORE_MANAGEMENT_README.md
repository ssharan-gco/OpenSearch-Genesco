# GenesCo — Admin-only Store Management

Base: GenesCo_Inactive_Stores_Merged_Teammate4_Full.zip.

Only authenticated OpenSearch username `admin` is allowed to manage stores.
- IT map: Manage Stores button visible only to admin.
- `/app/genescoMapStore/stores`: admin-only UI; others redirected to the IT map.
- `POST /api/genesco_map/stores`, `PUT /api/genesco_map/stores/{recordId}`, and `DELETE /api/genesco_map/stores/{recordId}`: server-side username verification; others get HTTP 403.
- `GET /api/genesco_map/stores`: unchanged; IT and USERS maps still read store locations.
- `GET /api/genesco_map/store_management_access`: reports `{canManageStores: true|false}` based on the current OpenSearch user's identity.
- Store management permissions are not granted merely by a role named `admin`; login username must be exactly `admin`.
- Authentication errors fail closed. The manager is hidden even for admin if the OpenSearch authinfo API is unavailable; check that OpenSearch Security provides `/_plugins/_security/authinfo` through OSD's `asCurrentUser` client.

## Test in DEV
1. Sign in as admin and verify `GET /api/genesco_map/store_management_access` returns true, Manage Stores is visible, and the page opens.
2. Sign in as an IT non-admin and verify the endpoint returns false, button is hidden, and the direct `/stores` route redirects to the IT map.
3. Verify a non-admin direct POST/PUT/DELETE to the plugin APIs returns HTTP 403 without changing documents.
4. Verify IT and USERS maps still read the same catalog, and that existing incidents, weather, inactivity status, and filters work.

## Important security note
Backend API authorization protects the plugin's write routes. OpenSearch index permissions must also block non-admin direct write access to `genesco-stores`, including from OpenSearch Dev Tools or other clients.
No new index or mapping changes required; no `node_modules` included.
