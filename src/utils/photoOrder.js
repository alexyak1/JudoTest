// Ordering for competition photos in the TV slideshow: newest competition
// first, so a photo's place follows the event it belongs to and not when it was
// uploaded or last edited. (Cropping uploads a fresh copy of a photo, which
// under an upload-time order would jump to the front.)
//
// This mirrors sortPhotosByCompetitionDate in the backend's
// controllers/photocontrollers.go, which orders the first response. The client
// needs its own copy because the slideshow polls for new photos and merges
// them into the list it already has.

import { competitionStartDate } from './competitions';

const startOf = (photo) => competitionStartDate({ date: photo.competition_date });

const uploadedAt = (photo) => Date.parse(photo.created_at) || 0;

export const comparePhotos = (a, b) => {
    // Newest competition first; photos with no date sink to the end.
    const da = startOf(a);
    const db = startOf(b);
    if (da !== db) return da < db ? 1 : -1;

    // Same day: keep one event's photos together rather than interleaved.
    const na = a.competition_name || '';
    const nb = b.competition_name || '';
    if (da && na !== nb) return na < nb ? -1 : 1;

    // Inside one event: newest upload first.
    const ta = uploadedAt(a);
    const tb = uploadedAt(b);
    if (ta !== tb) return tb - ta;
    return (b.id || 0) - (a.id || 0);
};

export const sortPhotos = (photos) => [...photos].sort(comparePhotos);
