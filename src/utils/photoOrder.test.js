import { sortPhotos } from './photoOrder';

// created_at grows with id, as it does for real uploads.
const photo = (id, name, date) => ({
    id,
    competition_name: name,
    competition_date: date,
    created_at: new Date(Date.UTC(2026, 10, 22, 12, 0, id)).toISOString(),
});

const ids = (photos) => photos.map((p) => p.id);

describe('sortPhotos', () => {
    it('puts the newest competition first, not the newest upload', () => {
        // Photo 9 is the freshest upload (a crop) but is from the oldest event.
        const photos = [
            photo(9, 'Spring Cup', '2026-03-01'),
            photo(3, 'Autumn Open', '2026-10-12'),
            photo(5, 'Winter Games', '2026-12-05'),
        ];
        expect(ids(sortPhotos(photos))).toEqual([5, 3, 9]);
    });

    it('slots a photo polled in later into its own competition, not the front', () => {
        const current = [
            photo(5, 'Winter Games', '2026-12-05'),
            photo(3, 'Autumn Open', '2026-10-12'),
        ];
        const fresh = [photo(8, 'Autumn Open', '2026-10-12')];
        // Same merge the slideshow does: fresh photos plus what it already has.
        expect(ids(sortPhotos([...fresh, ...current]))).toEqual([5, 8, 3]);
    });

    it('orders a multi-day event by its start date', () => {
        const photos = [
            photo(1, 'Single day', '2026-11-15'),
            photo(2, 'Weekend camp', '2026-11-14 - 2026-11-16'),
        ];
        expect(ids(sortPhotos(photos))).toEqual([1, 2]);
    });

    it('keeps two same-day events from interleaving', () => {
        const photos = [
            photo(4, 'Alpha Cup', '2026-11-14'),
            photo(3, 'Beta Cup', '2026-11-14'),
            photo(2, 'Alpha Cup', '2026-11-14'),
            photo(1, 'Beta Cup', '2026-11-14'),
        ];
        expect(ids(sortPhotos(photos))).toEqual([4, 2, 3, 1]);
    });

    it('puts the newest upload first inside one event', () => {
        const photos = [
            photo(1, 'Cup', '2026-11-14'),
            photo(3, 'Cup', '2026-11-14'),
            photo(2, 'Cup', '2026-11-14'),
        ];
        expect(ids(sortPhotos(photos))).toEqual([3, 2, 1]);
    });

    it('sinks photos without a competition date to the end', () => {
        const photos = [photo(2, '', ''), photo(1, 'Cup', '2025-01-01')];
        expect(ids(sortPhotos(photos))).toEqual([1, 2]);
    });

    it('does not reshuffle photos from an older backend that sends no dates', () => {
        // Without competition_date every photo ties, so upload order must win
        // over the event-name tie-break.
        const photos = [
            { id: 1, competition_name: 'B', created_at: '2026-11-22T12:00:01Z' },
            { id: 2, competition_name: 'A', created_at: '2026-11-22T12:00:02Z' },
        ];
        expect(ids(sortPhotos(photos))).toEqual([2, 1]);
    });

    it('does not mutate its input', () => {
        const photos = [photo(1, 'Old', '2026-01-01'), photo(2, 'New', '2026-06-01')];
        sortPhotos(photos);
        expect(ids(photos)).toEqual([1, 2]);
    });
});
