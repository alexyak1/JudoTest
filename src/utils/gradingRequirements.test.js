import { getNextGrade, monthsBetween, DAN_REQUIREMENTS } from './gradingRequirements';

const today = new Date(2026, 11, 14); // 2026-12-14
const belt = (color, graduation_date, dan) => ({ id: 1, color, graduation_date, dan });
const black = (dan, graduation_date) => belt('black', graduation_date, dan);

describe('getNextGrade', () => {
    it('suggests yellow for a student with no belts', () => {
        const g = getNextGrade([], '', today);
        expect(g.next).toBe('yellow');
        expect(g.hours).toBe(15);
        expect(g.minAge).toBe(7);
        expect(g.current).toBeNull();
        expect(g.earliest).toBeNull();
    });

    it('takes the SJF hours and age for the next step from the last grading', () => {
        const g = getNextGrade([belt('yellow', '2026-03-01')], '2017-04-10', today);
        expect(g.type).toBe('kyu');
        expect(g.next).toBe('yellow-orange');
        expect(g.hours).toBe(20);
        expect(g.minAge).toBe(8);
        expect(g.monthsSince).toBe(9);
        // Kyu grades are counted in training hours, which the app does not track.
        expect(g.earliest).toBeNull();
    });

    it('uses the highest belt even when the belts are recorded out of order', () => {
        const g = getNextGrade([belt('green', '2025-06-01'), belt('orange', '2024-06-01'), belt('yellow', '2026-01-01')], '', today);
        expect(g.current.color).toBe('green');
        expect(g.next).toBe('green-blue');
    });

    it('goes from blue straight to brown, as the app has no blue-brown step', () => {
        expect(getNextGrade([belt('blue', '2025-01-01')], '', today).next).toBe('brown');
        expect(getNextGrade([belt('blue', '2025-01-01')], '', today).hours).toBe(60);
    });

    it('checks the minimum age against the birth date', () => {
        // Turns 8 on 2027-04-10, so not yet.
        const young = getNextGrade([belt('yellow', '2026-03-01')], '2019-04-10', today);
        expect(young.ageStatus).toEqual({ ok: false, on: '2027-04-10' });
        // Turned 8 on 2026-04-10.
        const old = getNextGrade([belt('yellow', '2026-03-01')], '2018-04-10', today);
        expect(old.ageStatus).toEqual({ ok: true, on: '2026-04-10' });
        // No birth date, no verdict.
        expect(getNextGrade([belt('yellow', '2026-03-01')], '', today).ageStatus).toBeNull();
    });

    it('counts the age as met on the birthday itself', () => {
        const g = getNextGrade([belt('yellow', '2026-03-01')], '2018-12-14', today);
        expect(g.ageStatus.ok).toBe(true);
    });

    it('ignores colours it does not know', () => {
        const g = getNextGrade([belt('purple', '2026-01-01')], '', today);
        expect(g.next).toBe('yellow');
    });

    describe('half belts', () => {
        it('are skipped from age 15: orange goes straight to green', () => {
            const g = getNextGrade([belt('orange', '2026-03-01')], '2011-01-01', today); // 15
            expect(g.next).toBe('green');
            expect(g.kyu).toBe(3);
            expect(g.hours).toBe(40);
            expect(g.halfBeltsSkipped).toBe(true);
        });

        it('are used under 15: orange goes to orange-green', () => {
            const g = getNextGrade([belt('orange', '2026-03-01')], '2012-06-01', today); // 14
            expect(g.next).toBe('orange-green');
            expect(g.halfBeltsSkipped).toBe(false);
        });

        it('switch on the 15th birthday itself, not the day before', () => {
            expect(getNextGrade([belt('orange', '2026-03-01')], '2011-12-14', today).next).toBe('green');
            expect(getNextGrade([belt('orange', '2026-03-01')], '2011-12-15', today).next).toBe('orange-green');
        });

        it('are passed over for someone who already holds one', () => {
            const g = getNextGrade([belt('yellow-orange', '2025-01-01')], '2000-01-01', today);
            expect(g.next).toBe('orange');
        });

        it('are skipped from yellow too', () => {
            expect(getNextGrade([belt('yellow', '2025-01-01')], '2000-01-01', today).next).toBe('orange');
            expect(getNextGrade([belt('green', '2025-01-01')], '2000-01-01', today).next).toBe('blue');
        });

        it('leave a first belt, and blue to brown, as they are', () => {
            expect(getNextGrade([], '2000-01-01', today).next).toBe('yellow');
            expect(getNextGrade([belt('blue', '2025-01-01')], '2000-01-01', today).next).toBe('brown');
        });

        it('stay in the list when the age is unknown, and say the age could change it', () => {
            const g = getNextGrade([belt('orange', '2026-03-01')], '', today);
            expect(g.next).toBe('orange-green');
            expect(g.halfBeltNeedsBirthDate).toBe(true);
            // A full belt next needs no such warning.
            expect(getNextGrade([belt('yellow-orange', '2026-03-01')], '', today).halfBeltNeedsBirthDate).toBe(false);
        });

        it('do not touch the dan path', () => {
            expect(getNextGrade([belt('brown', '2026-03-01')], '2000-01-01', today).next).toBe('black');
        });
    });

    describe('first dan', () => {
        it('needs a year as brown belt and age 16', () => {
            const g = getNextGrade([belt('brown', '2026-03-01')], '2008-01-01', today);
            expect(g.type).toBe('dan');
            expect(g.next).toBe('black');
            expect(g.dan).toBe(1);
            expect(g.minYears).toBe(1);
            expect(g.minAge).toBe(16);
            expect(g.hours).toBeNull();
            expect(g.waitStatus).toEqual({ ok: false, on: '2027-03-01', monthsLeft: 2 });
            expect(g.ageStatus.ok).toBe(true);
            expect(g.earliest).toEqual({ on: '2027-03-01', ok: false, monthsLeft: 2, complete: true });
        });

        it('is eligible once the year has passed', () => {
            const g = getNextGrade([belt('brown', '2025-12-14')], '', today);
            expect(g.waitStatus.ok).toBe(true);
            expect(g.waitStatus.on).toBe('2026-12-14');
            expect(g.earliest.ok).toBe(true);
        });
    });

    describe('next dan', () => {
        it('counts 3 dan from the date of the 2 dan grading', () => {
            const g = getNextGrade([belt('brown', '2018-01-01'), black(1, '2022-02-01'), black(2, '2025-03-20')], '1990-05-01', today);
            expect(g.type).toBe('dan');
            expect(g.dan).toBe(3);
            expect(g.current).toEqual({ color: 'black', dan: 2, date: '2025-03-20' });
            expect(g.minYears).toBe(3);
            expect(g.minAge).toBe(21);
            expect(g.waitStatus).toEqual({ ok: false, on: '2028-03-20', monthsLeft: 15 });
            expect(g.ageStatus.ok).toBe(true);
            expect(g.earliest).toEqual({ on: '2028-03-20', ok: false, monthsLeft: 15, complete: true });
        });

        it('uses the highest dan whatever order the belts were recorded in', () => {
            const g = getNextGrade([black(2, '2025-03-20'), black(1, '2022-02-01')], '', today);
            expect(g.dan).toBe(3);
        });

        it('lets the age be the later of the two', () => {
            // 1 dan since 2020, so 2 dan is open from 2022-01-01, but they turn 18 only in 2028.
            const g = getNextGrade([black(1, '2020-01-01')], '2010-01-01', today);
            expect(g.waitStatus.ok).toBe(true);
            expect(g.ageStatus).toEqual({ ok: false, on: '2028-01-01' });
            expect(g.earliest.on).toBe('2028-01-01');
            expect(g.earliest.ok).toBe(false);
        });

        it('is open when both the time and the age are met', () => {
            const g = getNextGrade([black(1, '2020-01-01')], '1990-01-01', today);
            expect(g.earliest.ok).toBe(true);
            expect(g.earliest.on).toBe('2022-01-01');
        });

        it('gives the time alone, flagged incomplete, without a birth date', () => {
            const g = getNextGrade([black(2, '2025-03-20')], '', today);
            expect(g.ageStatus).toBeNull();
            expect(g.earliest).toEqual({ on: '2028-03-20', ok: false, monthsLeft: 15, complete: false });
        });

        it('asks for the dan when a black belt has none recorded', () => {
            const g = getNextGrade([belt('brown', '2020-01-01'), black(undefined, '2022-01-01')], '', today);
            expect(g.type).toBe('dan');
            expect(g.needsDan).toBe(true);
            expect(g.next).toBeUndefined();
        });

        it('ignores a black belt with no dan once another one has it', () => {
            const g = getNextGrade([black(undefined, '2018-01-01'), black(2, '2025-03-20')], '', today);
            expect(g.needsDan).toBeUndefined();
            expect(g.dan).toBe(3);
        });

        it('has no SJF rule from 6 dan up, which EJU/IJF award', () => {
            const g = getNextGrade([black(6, '2015-01-01')], '', today);
            expect(g.beyondSjf).toBe(true);
            expect(g.next).toBeUndefined();
        });
    });
});

describe('DAN_REQUIREMENTS', () => {
    it('needs as many years as the dan being tried for, with age rising', () => {
        DAN_REQUIREMENTS.forEach((r) => expect(r.minYears).toBe(r.dan));
        expect(DAN_REQUIREMENTS.map((r) => r.minAge)).toEqual([18, 21, 25, 30, 36]);
    });
});

describe('monthsBetween', () => {
    it('counts whole months', () => {
        expect(monthsBetween(new Date(2026, 2, 1), new Date(2026, 11, 14))).toBe(9);
        expect(monthsBetween(new Date(2026, 2, 20), new Date(2026, 11, 14))).toBe(8);
    });

    it('never goes negative', () => {
        expect(monthsBetween(new Date(2027, 0, 1), new Date(2026, 11, 14))).toBe(0);
    });
});
