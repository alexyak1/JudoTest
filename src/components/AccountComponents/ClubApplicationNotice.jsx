import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { FiClock, FiAlertCircle } from 'react-icons/fi';

const Notice = styled.div`
    display: flex;
    align-items: flex-start;
    gap: 0.8rem;
    padding: 1rem 1.2rem;
    margin-bottom: 1.5rem;
    border-radius: 12px;
    font-size: 0.9rem;
    line-height: 1.5;
    font-family: 'Inter', sans-serif;
    color: ${p => p.$color};
    background: ${p => p.$bg};
    border: 1px solid ${p => p.$border};

    svg { flex-shrink: 0; margin-top: 0.15rem; }
    strong { color: #ffffff; }
    a { color: inherit; font-weight: 600; }
`;

const PENDING = { $color: '#f59e0b', $bg: 'rgba(245, 158, 11, 0.1)', $border: 'rgba(245, 158, 11, 0.25)' };
const REJECTED = { $color: '#ff6b6b', $bg: 'rgba(255, 107, 107, 0.1)', $border: 'rgba(255, 107, 107, 0.25)' };

// Where a student stands with a club application that is pending or was turned
// down. Coaches and admins never see it: by then the club exists. The way to
// start an application lives in the "Join a Club" card on the profile.
export default function ClubApplicationNotice({ user }) {
    if (!user || user.role !== 'student') return null;

    const app = user.club_application;

    if (app?.status === 'pending') {
        return (
            <Notice {...PENDING}>
                <FiClock size={18} />
                <div>
                    Your club <strong>{app.name}</strong> is waiting for approval. We'll email you
                    as soon as it has been reviewed. Until then it stays private.
                </div>
            </Notice>
        );
    }

    if (app?.status === 'rejected') {
        return (
            <Notice {...REJECTED}>
                <FiAlertCircle size={18} />
                <div>
                    Your application for <strong>{app.name}</strong> wasn't approved. If you think that's a
                    mistake, reply to the email we sent you, or{' '}
                    <Link to="/register-club">apply again</Link> with more details.
                </div>
            </Notice>
        );
    }

    return null;
}
