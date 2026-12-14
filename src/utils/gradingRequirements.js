// What a student needs before trying for the next belt, per Svenska
// Judoförbundet (SJF):
//   - kyu belts: "Graderingsbestämmelser för kyu-grader", in force from 2017-03-01
//     (table on p. 4, "minst X timmar" counted from the last grading, "minst Y år" = age)
//   - 1 dan and up: "Bestämmelser för dan-grader, Del 1", in force from 2020-01-01
//     ("Minimiålder" and "Kortast tid från föregående grad")
// The kyu rules are a recommendation; clubs may set their own.

// The belts the app records, lowest to highest. The half belts are the
// "with coloured marking" steps; black is any dan grade.
export const BELT_CHAIN = [
    'yellow', 'yellow-orange', 'orange', 'orange-green', 'green', 'green-blue', 'blue', 'brown', 'black',
];

// The half belts exist to give children more chances at a new colour, and from
// NO_HALF_BELTS_FROM_AGE on they are skipped. The age is the club's rule: SJF's 2017
// kyu rules give the half steps recommended ages of 8-13 but name no age where they stop.
export const HALF_BELTS = ['yellow-orange', 'orange-green', 'green-blue'];
export const NO_HALF_BELTS_FROM_AGE = 15;

// Requirements to take the belt, keyed by the belt being tried for.
export const KYU_REQUIREMENTS = {
    yellow:          { kyu: 5, hours: 15, minAge: 7 },
    'yellow-orange': { kyu: 5, hours: 20, minAge: 8 },
    orange:          { kyu: 4, hours: 25, minAge: 8 },
    'orange-green':  { kyu: 4, hours: 30, minAge: 9 },
    green:           { kyu: 3, hours: 40, minAge: 10 },
    'green-blue':    { kyu: 3, hours: 45, minAge: 11 },
    blue:            { kyu: 2, hours: 50, minAge: 12 },
    brown:           { kyu: 1, hours: 60, minAge: 15 },
};

// First black belt: at least a year after 1 kyu, and 16 or older.
export const FIRST_DAN_REQUIREMENT = { dan: 1, minYears: 1, minAge: 16 };

// 2 dan and up. minYears is the shortest time as the previous dan for the
// standard exam; the adapted programme (anpassat program) doubles it and raises the age.
export const DAN_REQUIREMENTS = [
    { dan: 2, minYears: 2, minAge: 18 },
    { dan: 3, minYears: 3, minAge: 21 },
    { dan: 4, minYears: 4, minAge: 25 },
    { dan: 5, minYears: 5, minAge: 30 },
    { dan: 6, minYears: 6, minAge: 36 },
];

// Dates are stored as 'YYYY-MM-DD'. Parse as a local date so no timezone shifts the day.
const parseDate = (value) => {
    if (!value) return null;
    const [y, m, d] = String(value).slice(0, 10).split('-').map(Number);
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d);
};

const pad = (n) => String(n).padStart(2, '0');
export const formatDate = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const addYears = (date, years) => new Date(date.getFullYear() + years, date.getMonth(), date.getDate());

// Whole years old on `on`.
const ageOn = (birth, on) => {
    const age = on.getFullYear() - birth.getFullYear();
    return on < addYears(birth, age) ? age - 1 : age;
};

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

// Whole months from `from` to `to`, never negative.
export const monthsBetween = (from, to) => {
    const months = (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth())
        - (to.getDate() < from.getDate() ? 1 : 0);
    return Math.max(0, months);
};

// The student's current belt: the highest recorded one. Among black belts that is the
// highest dan (each dan grade is its own record), and the latest date if recorded twice.
const currentBelt = (belts) => {
    let best = null;
    (belts || []).forEach((belt) => {
        const rank = BELT_CHAIN.indexOf(belt.color);
        if (rank < 0) return;
        const date = parseDate(belt.graduation_date);
        const dan = belt.color === 'black' ? Number(belt.dan) || 0 : 0;
        const higher = !best || rank > best.rank
            || (rank === best.rank && (dan > best.dan
                || (dan === best.dan && date && best.date && date > best.date)));
        if (higher) best = { color: belt.color, rank, dan, date };
    });
    return best;
};

// Builds the answer for a belt or dan that has a rule. `req` is a KYU_REQUIREMENTS,
// FIRST_DAN_REQUIREMENT or DAN_REQUIREMENTS entry.
const buildResult = ({ type, next, req, current, birth, now }) => {
    const result = {
        type,
        next,
        kyu: req.kyu || null,
        dan: req.dan || null,
        current: current ? {
            color: current.color,
            dan: current.dan || null,
            date: current.date ? formatDate(current.date) : null,
        } : null,
        monthsSince: current && current.date ? monthsBetween(current.date, now) : null,
        hours: req.hours || null,
        minAge: req.minAge,
        minYears: req.minYears || null,
        ageStatus: null,
        waitStatus: null,
        earliest: null,
    };

    if (birth) {
        const reachedOn = addYears(birth, req.minAge);
        result.ageStatus = { ok: reachedOn <= now, on: formatDate(reachedOn) };
    }

    if (req.minYears && current && current.date) {
        const eligibleOn = addYears(current.date, req.minYears);
        result.waitStatus = {
            ok: eligibleOn <= now,
            on: formatDate(eligibleOn),
            monthsLeft: monthsBetween(now, eligibleOn),
        };
    }

    // The day both the waiting time and the age are met. Only dan grades have a waiting
    // time to count (kyu grades need training hours, which the app does not track).
    // `complete` is false while the date of birth is missing, so the age is not included.
    if (result.waitStatus) {
        const dates = [result.waitStatus.on];
        if (result.ageStatus) dates.push(result.ageStatus.on);
        const on = dates.sort()[dates.length - 1]; // ISO dates sort as text
        const onDate = parseDate(on);
        result.earliest = {
            on,
            ok: onDate <= now,
            monthsLeft: monthsBetween(now, onDate),
            complete: !!result.ageStatus,
        };
    }

    return result;
};

// Works out what is needed for the next belt, or the next dan for a black belt.
//   belts      the student's recorded belts ({ color, dan, graduation_date })
//   birthDate  'YYYY-MM-DD' or empty
//   today      injectable for tests
// Returns, apart from the cases below, { type: 'kyu' | 'dan', next, dan, kyu, current, monthsSince,
//   hours, minAge, minYears, ageStatus, waitStatus, earliest }.
// A black belt with no dan recorded gives { type: 'dan', needsDan: true, current }, and one
// at 6 dan or above { type: 'dan', beyondSjf: true, current }: 7 dan and up are awarded
// by EJU/IJF, so there is no SJF rule to count.
export const getNextGrade = (belts, birthDate, today = new Date()) => {
    const now = startOfDay(today);
    const birth = parseDate(birthDate);
    const current = currentBelt(belts);

    if (current && current.color === 'black') {
        if (!current.dan) return { type: 'dan', needsDan: true, current };
        const req = DAN_REQUIREMENTS.find((r) => r.dan === current.dan + 1);
        if (!req) return { type: 'dan', beyondSjf: true, current };
        return buildResult({ type: 'dan', next: 'black', req, current, birth, now });
    }

    // From NO_HALF_BELTS_FROM_AGE the half belts are skipped. With no birth date the age is
    // unknown, so the half belt is shown and the result says the age could change that.
    const skipHalfBelts = !!birth && ageOn(birth, now) >= NO_HALF_BELTS_FROM_AGE;
    let rank = current ? current.rank + 1 : 0;
    while (skipHalfBelts && HALF_BELTS.includes(BELT_CHAIN[rank])) rank += 1;
    const next = BELT_CHAIN[rank];

    if (next === 'black') {
        return buildResult({ type: 'dan', next, req: FIRST_DAN_REQUIREMENT, current, birth, now });
    }
    const result = buildResult({ type: 'kyu', next, req: KYU_REQUIREMENTS[next], current, birth, now });
    result.halfBeltsSkipped = skipHalfBelts;
    result.halfBeltNeedsBirthDate = !birth && HALF_BELTS.includes(next);
    return result;
};
