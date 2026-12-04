# Inactive stores (IT / USERS)

- Existing `genesco-stores` records with no `active` field are **Active**. No migration/index recreation required.
- In IT > Manage Stores > View Stores > Edit, uncheck `Active store` and save. This writes `active:false` to the existing indexed store record. Rechecking sets `active:true`.
- IT displays the inactive store as a grey marker. `Inactive Stores` appears below EOD / Maintenance **only when count > 0** (respecting existing filters). Inactive entries do not count in the normal Up/Warning/Down/EOD filters. The inactive detail panel shows address/city/state/ZIP/coordinates, an inactive message, and store-scoped IT comment. No register metrics, errors, or health graphs are loaded in this view.
- USERS excludes inactive records before map, search, brand/state/region/status filters, counts, CSV export and weather overlay. The USERS page picks up additions/deactivations/reactivations within its normal map refresh interval.
- Inactive notes remain in `genesco-register-notes` using a stable per-location key `INACT_<hash>` and are not auto-resolved by Healthy register telemetry. Notes are hidden while Active; when reactivated they remain stored, so re-deactivation restores the previous note until cleared in IT.
- DEV-first release recommended. **No bulk re-seeding**: it would not be needed and could overwrite catalog changes.
- **IMPORTANT**: Current `genesco-stores` has `dynamic: strict`. Before saving `active` status, add its mapping once to each target cluster, in that cluster's Dev Tools:

  ```http
  PUT genesco-stores/_mapping
  {
    "properties": {
      "active": { "type": "boolean" }
    }
  }
  ```

  Verify with `GET genesco-stores/_mapping`. This adds the field definition without touching existing 1,085 records. The seed script's mapping was also updated for *future new* indexes. Apply first to DEV; deploy to PROD only following approval.

- Status changes are made on the same authenticated OpenSearch CRUD API. Enforce IT-only write privileges at the server/index level before PROD; existing application uses current-user OpenSearch permissions and the USERS page not showing controls is not a security boundary.
