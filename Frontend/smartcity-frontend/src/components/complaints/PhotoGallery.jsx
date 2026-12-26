import { useState } from 'react';
import { useDeletePhoto } from '../../hooks/useComplaints.js';
import Modal from '../ui/Modal.jsx';
import ConfirmDialog from '../ui/ConfirmDialog.jsx';
import Icon from '../ui/Icon.jsx';

export default function PhotoGallery({ photos = [], canDelete = false }) {
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const remove = useDeletePhoto();

  if (photos.length === 0) return <p className="muted">No photos were added to this complaint.</p>;

  return (
    <>
      <ul className="gallery">
        {photos.map((photo) => (
          <li className="gallery__item" key={photo.photoId}>
            <button type="button" className="gallery__open" onClick={() => setViewing(photo)} aria-label="View photo full size">
              <img src={photo.imageUrl} alt="Complaint evidence" loading="lazy" />
            </button>
            {canDelete ? (
              <button type="button" className="gallery__delete" onClick={() => setDeleting(photo)} aria-label="Delete photo">
                <Icon name="trash" size={15} />
              </button>
            ) : null}
          </li>
        ))}
      </ul>

      {viewing ? (
        <Modal title="Photo" onClose={() => setViewing(null)} wide>
          <img className="lightbox" src={viewing.imageUrl} alt="Complaint evidence" />
        </Modal>
      ) : null}

      {deleting ? (
        <ConfirmDialog
          title="Delete this photo?"
          confirmLabel="Delete photo"
          cancelLabel="Keep photo"
          tone="danger"
          loading={remove.isPending}
          onCancel={() => setDeleting(null)}
          onConfirm={() => remove.mutate(deleting.photoId, { onSuccess: () => setDeleting(null) })}
        >
          <p>The photo will be removed from this complaint for good.</p>
        </ConfirmDialog>
      ) : null}
    </>
  );
}
