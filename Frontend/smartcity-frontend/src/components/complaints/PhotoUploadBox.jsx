import { useState } from 'react';
import toast from 'react-hot-toast';
import { useUploadPhoto } from '../../hooks/useComplaints.js';
import { MAX_PHOTOS } from '../../utils/constants.js';
import { getErrorMessage } from '../../utils/errors.js';
import PhotoPicker from './PhotoPicker.jsx';
import Button from '../ui/Button.jsx';

// Lets the owning citizen add more photos to an existing complaint.
export default function PhotoUploadBox({ complaintId, existingCount }) {
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const upload = useUploadPhoto();
  const room = MAX_PHOTOS - existingCount;

  if (room <= 0) return <p className="muted">This complaint already has the maximum of {MAX_PHOTOS} photos.</p>;

  async function handleUpload() {
    setBusy(true);
    let failed = 0;
    let lastError = null;
    for (const file of files) {
      try {
        await upload.mutateAsync({ complaintId, file });
      } catch (error) {
        failed += 1;
        lastError = error;
      }
    }
    setBusy(false);
    const done = files.length - failed;
    if (done > 0) toast.success(done === 1 ? 'Photo uploaded' : `${done} photos uploaded`);
    if (failed > 0) toast.error(`${failed} photo${failed > 1 ? 's' : ''} failed: ${getErrorMessage(lastError)}`);
    setFiles([]);
  }

  return (
    <div className="stack">
      <PhotoPicker files={files} onChange={setFiles} max={room} disabled={busy} label="Add more photos" />
      {files.length > 0 ? (
        <Button icon="upload" onClick={handleUpload} loading={busy}>
          Upload {files.length} photo{files.length > 1 ? 's' : ''}
        </Button>
      ) : null}
    </div>
  );
}
