import React, { useMemo } from 'react';
import styled from 'styled-components';
import { getNextGrade, DAN_REQUIREMENTS } from '../../utils/gradingRequirements';

const Wrap = styled.div`
    margin-top: 1rem;
    padding-top: 1rem;
    border-top: 1px solid rgba(255, 255, 255, 0.06);
`;

const Title = styled.h3`
    color: #999;
    font-family: 'Inter', sans-serif;
    margin: 0 0 0.6rem 0;
    font-size: 0.8rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
`;

const NextRow = styled.div`
    display: flex;
    align-items: center;
    gap: 0.6rem;
`;

const Dot = styled.div`
    width: 14px;
    height: 14px;
    border-radius: 50%;
    flex-shrink: 0;
    background: ${p => p.$color || '#444'};
    border: 1px solid rgba(255, 255, 255, 0.25);
    box-sizing: border-box;
`;

const NextName = styled.span`
    color: #ffffff;
    font-weight: 600;
    font-size: 0.95rem;
    text-transform: ${p => (p.$plain ? 'none' : 'capitalize')};
`;

const Muted = styled.span`
    color: #888;
    font-size: 0.78rem;
`;

const Last = styled.div`
    color: #888;
    font-size: 0.78rem;
    margin: 0.3rem 0 0.7rem 0;
`;

const Earliest = styled.div`
    background: rgba(102, 126, 234, 0.1);
    border-left: 3px solid #667eea;
    border-radius: 6px;
    padding: 0.55rem 0.8rem;
    margin-bottom: 0.8rem;
    color: #ddd;
    font-size: 0.85rem;
    line-height: 1.4;

    strong { color: #fff; }
`;

const Lead = styled.div`
    color: #aaa;
    font-size: 0.8rem;
    margin-bottom: 0.3rem;
`;

const Req = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 0.2rem 1rem;
    flex-wrap: wrap;
    padding: 0.4rem 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.04);
    font-size: 0.85rem;
    color: #ddd;
`;

const Status = styled.span`
    font-size: 0.78rem;
    color: ${p => (p.$tone === 'ok' ? '#51cf66' : p.$tone === 'wait' ? '#ffa94d' : '#888')};
`;

const Note = styled.p`
    color: #666;
    font-size: 0.72rem;
    line-height: 1.4;
    margin: 0.6rem 0 0 0;
`;

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

const ago = (months) => {
    if (months < 1) return 'less than a month ago';
    if (months < 24) return `${plural(months, 'month')} ago`;
    return `${Math.floor(months / 12)} years ago`;
};

const inMonths = (months) => {
    if (months < 1) return 'in less than a month';
    if (months < 24) return `in ${plural(months, 'month')}`;
    const years = Math.floor(months / 12);
    const rest = months % 12;
    return `in ${plural(years, 'year')}${rest ? ` ${plural(rest, 'month')}` : ''}`;
};

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// "2 dan" for a black belt, "Brown" for the rest.
const gradeName = (grade) => (grade.color === 'black' && grade.dan ? `${grade.dan} dan` : cap(grade.color));

const DanTable = () => (
    <>
        <Lead>Shortest time as the previous dan before trying for the next:</Lead>
        {DAN_REQUIREMENTS.map(r => (
            <Req key={r.dan}>
                <span>{r.dan} dan: {plural(r.minYears, 'year')} as {r.dan - 1} dan</span>
                <Status>age {r.minAge}+</Status>
            </Req>
        ))}
    </>
);

// What the student needs before trying for the next belt, and for a dan holder the
// earliest date they can try for the next dan, counted from the date of their current dan.
const NextBeltInfo = ({ belts, birthDate, beltColors = {} }) => {
    const grade = useMemo(() => getNextGrade(belts, birthDate), [belts, birthDate]);

    // A black belt we cannot count from: no dan recorded, or past what SJF's rules cover.
    if (grade.type === 'dan' && !grade.next) {
        return (
            <Wrap>
                <Title>Next dan</Title>
                {grade.beyondSjf ? (
                    <Note style={{ marginTop: 0 }}>
                        7 dan and above are awarded by EJU/IJF on the Swedish federation's
                        application, so there is no waiting time to count here.
                    </Note>
                ) : (
                    <>
                        <Earliest>
                            Say which dan your black belt is to see when you can try for the next.
                            Tap the black belt above, choose Edit and set <strong>Dan grade</strong>.
                        </Earliest>
                        <DanTable />
                        <Note>
                            The adapted programme (anpassat program) takes twice as long. Dan exams
                            also need grading points. Svenska Judoförbundet rules.
                        </Note>
                    </>
                )}
            </Wrap>
        );
    }

    const isDan = grade.type === 'dan';
    const prev = grade.current;
    const earliest = grade.earliest;
    const fromGrade = prev && prev.color === 'black' ? `${prev.dan} dan` : `${prev ? prev.color : 'brown'} belt`;

    return (
        <Wrap>
            <Title>{grade.dan > 1 ? 'Next dan' : 'Next belt'}</Title>
            <NextRow>
                <Dot $color={beltColors[grade.next]} />
                {isDan
                    ? <><NextName $plain>{grade.dan} dan</NextName><Muted>black belt</Muted></>
                    : <><NextName>{grade.next}</NextName><Muted>{grade.kyu} kyu</Muted></>}
            </NextRow>
            <Last>
                {prev
                    ? <>Last graded: {gradeName(prev)}{prev.date ? ` on ${prev.date}` : ''}{grade.monthsSince !== null ? ` (${ago(grade.monthsSince)})` : ''}</>
                    : 'No belt recorded yet'}
            </Last>

            {earliest && (
                <Earliest>
                    {earliest.ok
                        ? <>✓ You meet the time{grade.ageStatus ? ' and age' : ''} requirement for {grade.dan} dan.</>
                        : <>You can try for {grade.dan} dan from <strong>{earliest.on}</strong> ({inMonths(earliest.monthsLeft)}).</>}
                    {!earliest.complete && <> Add a date of birth to include the age requirement.</>}
                </Earliest>
            )}

            <Lead>To be able to try for it:</Lead>

            {grade.hours && (
                <Req>
                    <span>{grade.hours} training hours since the last grading</span>
                    <Status>not tracked in the app</Status>
                </Req>
            )}

            {grade.minYears && (
                <Req>
                    <span>At least {plural(grade.minYears, 'year')} as {fromGrade}</span>
                    {grade.waitStatus
                        ? grade.waitStatus.ok
                            ? <Status $tone="ok">✓ since {grade.waitStatus.on}</Status>
                            : <Status $tone="wait">from {grade.waitStatus.on} ({inMonths(grade.waitStatus.monthsLeft)})</Status>
                        : <Status>needs a graduation date</Status>}
                </Req>
            )}

            <Req>
                <span>Age {grade.minAge} or older</span>
                {grade.ageStatus
                    ? grade.ageStatus.ok
                        ? <Status $tone="ok">✓ reached</Status>
                        : <Status $tone="wait">turns {grade.minAge} on {grade.ageStatus.on}</Status>
                    : <Status>add a date of birth to check</Status>}
            </Req>

            {grade.halfBeltsSkipped && (
                <Note>From age 15 the half belts are skipped, so this goes straight to the next full belt.</Note>
            )}
            {grade.halfBeltNeedsBirthDate && (
                <Note>From age 15 the half belts are skipped. Add a date of birth and this shows the right next belt.</Note>
            )}

            <Note>
                {isDan ? 'A dan exam also needs grading points and a passed exam; the adapted programme (anpassat program) takes twice as long. ' : ''}
                Svenska Judoförbundet {isDan ? 'rules' : 'recommendations'}; your club may set its own requirements.
            </Note>
        </Wrap>
    );
};

export default NextBeltInfo;
