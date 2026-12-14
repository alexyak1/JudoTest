import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { apiRequest } from '../../utils/api';

// The admin runs JudoQuiz and belongs to no club, so the Students and Club tabs
// have to be told which club to show: all of them, or one.

export const useAdminClubs = (enabled = true) => {
    const [clubs, setClubs] = useState([]);
    useEffect(() => {
        if (!enabled) return;
        apiRequest('/admin/clubs')
            .then(data => setClubs([...data].sort((a, b) => a.name.localeCompare(b.name))))
            .catch(() => {});
    }, [enabled]);
    return clubs;
};

const Bar = styled.div`
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.6rem;
    margin-bottom: 1.2rem;
`;

const BarLabel = styled.span`
    color: #a0a0a0;
    font-size: 0.85rem;
    font-family: 'Inter', sans-serif;
`;

const Select = styled.select`
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 8px;
    padding: 0.5rem 0.8rem;
    color: #ffffff;
    font-size: 0.9rem;
    max-width: 100%;
    &:focus { outline: none; border-color: #667eea; }
    option { background: #1a1a2e; color: #ffffff; }
`;

export const clubOptionLabel = (club) =>
    club.status && club.status !== 'approved' ? `${club.name} (${club.status})` : club.name;

export default function AdminClubPicker({ clubs, value, onChange }) {
    return (
        <Bar>
            <BarLabel>Club</BarLabel>
            <Select value={value} onChange={e => onChange(e.target.value)} aria-label="Club">
                <option value="">All clubs</option>
                {clubs.map(c => (
                    <option key={c.id} value={String(c.id)}>{clubOptionLabel(c)}</option>
                ))}
            </Select>
        </Bar>
    );
}
