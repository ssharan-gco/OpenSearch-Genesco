import { useEffect, useMemo, useState } from 'react';
import { SiteRecord } from '../../lib/types';
import { inactiveStoreNoteScope } from '../../lib/inactiveStore';
import { RegisterNotes, RegisterNotesClient, normalizeNoteRegisterId } from '../../services/registerNotes';
import { RegisterNoteEditor } from './RegisterNoteEditor';

/** IT only. Never load or display telemetry for a deactivated location. */
export const InactiveStoreDetail = ({ site, registerNotesClient, onClose }: {
  site: SiteRecord;
  registerNotesClient: RegisterNotesClient;
  onClose: () => void;
}) => {
  const scope = useMemo(() => inactiveStoreNoteScope(site), [site.recordId, site.siteId, site.name, site.address, site.city, site.state]);
  const [notes, setNotes] = useState<RegisterNotes>({});
  const [error, setError] = useState('');
  useEffect(() => {
    let cancelled = false;
    setNotes({});
    setError('');
    // Only read the saved notes. An inactive store has no live register health check.
    registerNotesClient.readStore(site.siteId, true)
      .then((result) => { if (!cancelled) setNotes(result); })
      .catch((cause) => { if (!cancelled) setError(`Unable to load store comments: ${String(cause?.message || cause)}`); });
    return () => { cancelled = true; };
  }, [site.siteId, registerNotesClient, scope]);

  const saveNote = async (registerId: string, incidentNumber: string, comment: string) => {
    const saved = await registerNotesClient.save(site.siteId, registerId, incidentNumber, comment);
    const key = normalizeNoteRegisterId(registerId);
    setNotes((previous) => {
      const result = { ...previous };
      if (saved) result[key] = saved;
      else delete result[key];
      return result;
    });
    setError('');
  };

  return (
    <>
      <div id="overlay-bg" onClick={onClose} />
      <div id="detail-panel" className="genesco-inactive-detail" role="dialog" aria-label={`Inactive store ${site.siteId}`}>
        <div className="dp-header genesco-inactive-header">
          <div className="store-dashboard-heading">
            <div className="store-dashboard-eyebrow">GENESCO · STORE DETAILS</div>
            <div className="dp-title">Store #{site.siteId} — {site.name}</div>
            <div className="gm-subtitle">{site.address}, {site.city}, {site.state} {site.zip}</div>
          </div>
          <button type="button" className="genesco-inactive-close" onClick={onClose} aria-label="Close store details">✕ Close</button>
        </div>
        <div className="genesco-inactive-content">
          <div className="genesco-inactive-location">
            <h2>Store information</h2>
            <dl>
              <div><dt>Store number</dt><dd>{site.siteId}</dd></div>
              <div><dt>Store name</dt><dd>{site.name}</dd></div>
              <div><dt>Address</dt><dd>{site.address}</dd></div>
              <div><dt>City</dt><dd>{site.city}</dd></div>
              <div><dt>State / Province</dt><dd>{site.state}</dd></div>
              <div><dt>ZIP / Postal</dt><dd>{site.zip}</dd></div>
              <div><dt>Latitude</dt><dd>{site.lat}</dd></div>
              <div><dt>Longitude</dt><dd>{site.lon}</dd></div>
            </dl>
          </div>
          <div className="genesco-inactive-state" role="status">This store is inactive. Operational health, register information and errors are not displayed.</div>
          <div className="store-no-register-incident genesco-inactive-notes">
            <div className="store-no-register-incident-label">
              <strong>Inactive store incident / status update</strong>
              <span>IT-only comment for this inactive location</span>
            </div>
            <RegisterNoteEditor
              registerId={scope}
              scopeLabel={`Store #${site.siteId}`}
              note={notes[scope]}
              onSave={saveNote}
            />
          </div>
          {error && <div className="register-comment-error" role="alert">{error}</div>}
        </div>
      </div>
    </>
  );
};
