import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FiPlus, FiChevronDown, FiChevronUp, FiTrash2, FiUserPlus, FiImage, FiCheck, FiX } from 'react-icons/fi';
import { apiRequest } from '../../utils/api';
import { useAuth } from '../../hooks/useAuth';
import StudentProfile from './StudentProfile';
import ClubSection from './ClubSection';
import AdminClubPicker, { useAdminClubs, clubOptionLabel } from './AdminClubPicker';
import CompetitionPhotosModal from './CompetitionPhotosModal';
import { API_BASE } from "../../utils/apiBase";
import { isUpcomingCompetition } from '../../utils/competitions';


const Card = styled.div`
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 16px;
    padding: 2rem;
    margin-bottom: 1.5rem;

    @media (max-width: 768px) {
        padding: 1.2rem;
        border-radius: 12px;
    }
`;

const StudentGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: 1rem;
    margin-top: 1rem;

    @media (max-width: 768px) {
        grid-template-columns: 1fr;
    }
`;

const StudentCard = styled.div`
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    padding: 1.2rem;
    cursor: pointer;
    transition: all 0.3s;
    &:hover { border-color: #667eea; background: rgba(102, 126, 234, 0.05); }
`;

const CardHeader = styled.div`
    display: flex;
    align-items: center;
    gap: 1rem;
`;

const MiniAvatar = styled.div`
    width: 45px;
    height: 45px;
    border-radius: 50%;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    font-weight: 600;
    overflow: hidden;
    img { width: 100%; height: 100%; object-fit: cover; }
    flex-shrink: 0;
`;

const CardName = styled.div`
    color: #ffffff;
    font-weight: 600;
    font-family: 'Inter', sans-serif;
`;

const CardSub = styled.div`
    color: #a0a0a0;
    font-size: 0.85rem;
`;

const BackBtn = styled.button`
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.15);
    color: #a0a0a0;
    border-radius: 8px;
    padding: 0.5rem 1rem;
    cursor: pointer;
    font-size: 0.9rem;
    margin-bottom: 1.5rem;
    transition: all 0.3s;
    &:hover { border-color: #667eea; color: #fff; }
`;

const SectionHeader = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
`;

const SectionTitle = styled.h3`
    color: #ffffff;
    font-family: 'Inter', sans-serif;
    margin: 0;
`;

const AddBtn = styled.button`
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border: none;
    color: #fff;
    border-radius: 8px;
    padding: 0.5rem 1rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 0.3rem;
    font-size: 0.85rem;
    font-weight: 500;
    transition: opacity 0.3s;
    &:hover { opacity: 0.85; }
`;

const EmptyState = styled.p`
    color: #666;
    font-style: italic;
`;

// Competition form styles
const Overlay = styled.div`
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 100;
    padding: 1rem;
`;

const Modal = styled.div`
    background: #1a1a2e;
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 16px;
    padding: 2rem;
    width: 100%;
    max-width: 520px;
    max-height: 90vh;
    overflow-y: auto;

    @media (max-width: 768px) {
        padding: 1.2rem;
        border-radius: 12px;
        max-height: 85vh;
    }
`;

const ModalTitle = styled.h3`
    color: #ffffff;
    margin: 0 0 1.5rem 0;
    font-family: 'Inter', sans-serif;
`;

const Form = styled.form`
    display: flex;
    flex-direction: column;
    gap: 1rem;
`;

const Label = styled.label`
    color: #a0a0a0;
    font-size: 0.85rem;
    margin-bottom: 0.2rem;
    display: block;
`;

const Input = styled.input`
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 10px;
    padding: 0.8rem 1rem;
    color: #ffffff;
    font-size: 1rem;
    outline: none;
    width: 100%;
    box-sizing: border-box;
    &:focus { border-color: #667eea; }
    &::placeholder { color: #555; }
    &::-webkit-calendar-picker-indicator { filter: invert(1); }
`;

const StudentCheckList = styled.div`
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    max-height: 200px;
    overflow-y: auto;
    padding: 0.5rem;
    background: rgba(255, 255, 255, 0.03);
    border-radius: 8px;
`;

const CheckItem = styled.label`
    display: flex;
    align-items: center;
    gap: 0.6rem;
    color: ${p => p.checked ? '#ffffff' : '#a0a0a0'};
    cursor: pointer;
    padding: 0.4rem 0.5rem;
    border-radius: 6px;
    transition: all 0.2s;
    font-size: 0.9rem;

    &:hover { background: rgba(255, 255, 255, 0.05); }

    input {
        accent-color: #667eea;
        width: 16px;
        height: 16px;
    }
`;

const SelectAllBtn = styled.span`
    color: #667eea;
    font-size: 0.8rem;
    cursor: pointer;
    &:hover { text-decoration: underline; }
`;

const ButtonRow = styled.div`
    display: flex;
    gap: 0.8rem;
    margin-top: 0.5rem;
`;

const SaveBtn = styled.button`
    flex: 1;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
    border: none;
    border-radius: 10px;
    padding: 0.8rem;
    font-weight: 600;
    cursor: pointer;
    &:hover { opacity: 0.9; }
    &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

const CancelBtn = styled.button`
    flex: 1;
    background: rgba(255, 255, 255, 0.08);
    color: #a0a0a0;
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 10px;
    padding: 0.8rem;
    cursor: pointer;
    &:hover { border-color: #667eea; color: #fff; }
`;

const ErrorMsg = styled.div`
    color: #ff6b6b;
    background: rgba(255, 107, 107, 0.1);
    border: 1px solid rgba(255, 107, 107, 0.2);
    border-radius: 8px;
    padding: 0.6rem;
    font-size: 0.85rem;
    text-align: center;
`;

const SuccessMsg = styled.div`
    color: #4ade80;
    font-size: 0.85rem;
    margin-top: 0.3rem;
`;

// Result editing
const Table = styled.table`
    width: 100%;
    border-collapse: collapse;
    margin-top: 0.5rem;
`;

const Th = styled.th`
    color: #a0a0a0;
    font-weight: 500;
    text-align: left;
    padding: 0.6rem 0.8rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    font-size: 0.85rem;
`;

const Td = styled.td`
    color: #ffffff;
    padding: 0.6rem 0.8rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    font-size: 0.9rem;
`;

const ResultSelect = styled.select`
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 6px;
    padding: 0.3rem 0.5rem;
    color: #ffffff;
    font-size: 0.85rem;
    outline: none;
    cursor: pointer;
    &:focus { border-color: #667eea; }
    option { background: #1a1a2e; }
`;

const ResultBadge = styled.span`
    padding: 0.15rem 0.5rem;
    border-radius: 10px;
    font-size: 0.8rem;
    font-weight: 500;
    background: ${p => {
        switch (p.result) {
            case 'gold': return 'rgba(255, 215, 0, 0.2)';
            case 'silver': return 'rgba(192, 192, 192, 0.2)';
            case 'bronze': return 'rgba(205, 127, 50, 0.2)';
            default: return 'rgba(255, 255, 255, 0.1)';
        }
    }};
    color: ${p => {
        switch (p.result) {
            case 'gold': return '#ffd700';
            case 'silver': return '#c0c0c0';
            case 'bronze': return '#cd7f32';
            default: return '#a0a0a0';
        }
    }};
`;

const CompRow = styled.div`
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 10px;
    margin-bottom: 0.8rem;
    overflow: hidden;
`;

const CompHeader = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.8rem 1rem;
    cursor: pointer;
    transition: background 0.2s;
    &:hover { background: rgba(255, 255, 255, 0.03); }
`;

const CompName = styled.span`
    color: #ffffff;
    font-weight: 500;
`;

const CompDate = styled.span`
    color: #a0a0a0;
    font-size: 0.85rem;
    margin-left: 0.8rem;
`;

const CompDetails = styled.div`
    padding: 0 1rem 1rem;
`;

const CompLink = styled.a`
    color: #667eea;
    font-size: 0.8rem;
    text-decoration: none;
    &:hover { text-decoration: underline; }
`;

const RemoveBtn = styled.button`
    background: none;
    border: none;
    color: #666;
    cursor: pointer;
    padding: 0.3rem;
    display: flex;
    align-items: center;
    transition: color 0.3s;
    &:hover { color: #ff6b6b; }
`;

const GroupLabel = styled.div`
    display: flex;
    align-items: center;
    gap: 0.6rem;
    color: #ffffff;
    font-family: 'Inter', sans-serif;
    font-weight: 600;
    font-size: 0.95rem;
    margin: 0.4rem 0 0.7rem;
    padding-bottom: 0.4rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);

    span { color: #888; font-weight: 400; font-size: 0.8rem; }
`;

// An admin belongs to no club: adminClubId says which club's students to show ('' = all).
const CoachDashboard = ({ studentId, onStudentChange, adminClubId = '', onAdminClubChange = () => {} }) => {
    const { user, refreshUser, isAdmin } = useAuth();
    const clubs = useAdminClubs(isAdmin);
    const [students, setStudents] = useState([]);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showCompForm, setShowCompForm] = useState(false);
    const [showAddStudent, setShowAddStudent] = useState(false);
    const [expandedComp, setExpandedComp] = useState(null);
    const [clubCoaches, setClubCoaches] = useState([]);
    const [clubCompetitions, setClubCompetitions] = useState([]);
    const [statsFilter, setStatsFilter] = useState('year');
    const [statsFrom, setStatsFrom] = useState('');
    const [statsTo, setStatsTo] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [statsPage, setStatsPage] = useState(0);
    const [eventsFilter, setEventsFilter] = useState('30days');
    const [eventsFrom, setEventsFrom] = useState('');
    const [eventsTo, setEventsTo] = useState('');
    const [eventsTab, setEventsTab] = useState('belts');
    const [studentSearch, setStudentSearch] = useState('');
    const [photosModal, setPhotosModal] = useState(null);
    const [pendingPhotos, setPendingPhotos] = useState([]);

    // An admin runs JudoQuiz rather than a club, so there is no club to wait for.
    const clubApproved = isAdmin || user?.club_status === 'approved';
    const clubQuery = isAdmin && adminClubId ? `?club_id=${adminClubId}` : '';

    const fetchPendingPhotos = async () => {
        try {
            const data = await apiRequest(`/coach/photos/pending${clubQuery}`);
            setPendingPhotos(data || []);
        } catch {
            setPendingPhotos([]);
        }
    };

    useEffect(() => {
        if (clubApproved) fetchPendingPhotos();
    }, [clubApproved, adminClubId]);

    const absoluteUrl = (url) => {
        if (!url) return '';
        if (url.startsWith('http')) return url;
        return `${API_BASE}${url}`;
    };

    const approvePending = async (photo) => {
        const next = pendingPhotos.filter(p => p.id !== photo.id);
        setPendingPhotos(next);
        try {
            await apiRequest(`/coach/photos/${photo.id}/approve`, { method: 'PUT' });
        } catch {
            setPendingPhotos(pendingPhotos);
        }
    };

    const rejectPending = async (photo) => {
        if (!window.confirm('Reject and delete this photo?')) return;
        const next = pendingPhotos.filter(p => p.id !== photo.id);
        setPendingPhotos(next);
        try {
            await apiRequest(`/coach/photos/${photo.id}`, { method: 'DELETE' });
        } catch {
            setPendingPhotos(pendingPhotos);
        }
    };

    const fetchStudents = async () => {
        try {
            const data = await apiRequest(`/coach/students${clubQuery}`);
            setStudents(data);
        } catch {
            // ignore
        }
        setLoading(false);
    };

    const fetchCoaches = () => {
        apiRequest(`/coach/club-coaches${clubQuery}`).then(setClubCoaches).catch(() => {});
    };

    const fetchCompetitions = () => {
        apiRequest(`/coach/competitions${clubQuery}`).then(setClubCompetitions).catch(() => {});
    };

    const refreshAll = () => {
        fetchStudents();
        fetchCoaches();
        fetchCompetitions();
    };

    useEffect(() => { refreshAll(); }, [adminClubId]);

    // Load student from URL param on mount
    useEffect(() => {
        if (studentId && !selectedStudent) {
            apiRequest(`/coach/students/${studentId}`)
                .then(setSelectedStudent)
                .catch(() => {});
        }
    }, [studentId]);

    const [confirmRemove, setConfirmRemove] = useState(null); // { id, name }

    const removeStudent = async () => {
        if (!confirmRemove) return;
        try {
            await apiRequest(`/coach/remove-student/${confirmRemove.id}`, { method: 'DELETE' });
            setStudents(prev => prev.filter(s => s.id !== confirmRemove.id));
        } catch {
            // ignore
        }
        setConfirmRemove(null);
    };

    const viewStudent = async (id) => {
        if (onStudentChange) onStudentChange(id);
        try {
            const data = await apiRequest(`/coach/students/${id}`);
            setSelectedStudent(data);
        } catch {
            // ignore
        }
    };

    const handleResultChange = async (compId, newResult) => {
        try {
            await apiRequest(`/coach/competitions/${compId}/result`, {
                method: 'PUT',
                body: JSON.stringify({ result: newResult }),
            });
            refreshAll();
        } catch {
            // ignore
        }
    };

    const handleCategoryChange = async (compId, newCategory) => {
        try {
            await apiRequest(`/coach/competitions/${compId}/category`, {
                method: 'PUT',
                body: JSON.stringify({ category: newCategory }),
            });
            refreshAll();
        } catch {
            // ignore
        }
    };

    // Group competitions from API data
    const getCompetitions = () => {
        const compMap = {};
        clubCompetitions.forEach(comp => {
            const key = `${comp.name}_${comp.date}`;
            if (!compMap[key]) {
                compMap[key] = { name: comp.name, date: comp.date, link: comp.link, participants: [] };
            }
            compMap[key].participants.push({
                ...comp,
                studentName: comp.user_name,
                studentId: comp.user_id,
            });
        });
        return Object.values(compMap).sort((a, b) => b.date.localeCompare(a.date));
    };

    // All possible participants: students + coaches
    const allParticipants = [
        ...clubCoaches.map(c => ({ ...c, _type: 'coach' })),
        ...students.map(s => ({ ...s, _type: 'student' })),
    ];

    if (selectedStudent) {
        return (
            <>
                <BackBtn onClick={() => { setSelectedStudent(null); if (onStudentChange) onStudentChange(null); }}>Back to Students</BackBtn>
                <StudentProfile user={selectedStudent} isOwnProfile={false} canEdit={true} />
            </>
        );
    }

    if (!clubApproved) {
        return <ClubSection user={user} onClubChanged={refreshUser} />;
    }

    if (loading) return <EmptyState>Loading students...</EmptyState>;

    // Filter competitions by date range
    const filterComps = (comps) => {
        if (!comps) return [];
        const year = String(new Date().getFullYear());
        return comps.filter(c => {
            if (isUpcomingCompetition(c)) return false;
            if (statsFilter === 'all') return true;
            if (statsFilter === 'year') return c.date && c.date.startsWith(year);
            if (statsFilter === 'custom') return (!statsFrom || c.date >= statsFrom) && (!statsTo || c.date <= statsTo);
            return true;
        });
    };

    const CATEGORY_GROUPS = {
        all: { label: 'All', match: () => true },
        children: { label: 'Children (U9-U18)', match: c => /^U(9|11|13|15|18)$/i.test((c.category || '').trim()) },
        seniors: { label: 'U21 / Senior / Masters', match: c => /^(U21|senior|M[1-9])$/i.test((c.category || '').trim()) },
    };

    const allMembers = [...students, ...clubCoaches];
    const getPersonStats = (person) => {
        let comps = filterComps(person.competitions);
        if (categoryFilter !== 'all') {
            comps = comps.filter(CATEGORY_GROUPS[categoryFilter]?.match || (() => true));
        }
        return {
            total: comps.length,
            gold: comps.filter(c => c.result === 'gold').length,
            silver: comps.filter(c => c.result === 'silver').length,
            bronze: comps.filter(c => c.result === 'bronze').length,
            medals: comps.filter(c => ['gold', 'silver', 'bronze'].includes(c.result)).length,
        };
    };

    const topCompetitors = [...allMembers]
        .map(p => ({ ...p, stats: getPersonStats(p) }))
        .filter(p => p.stats.total > 0)
        .sort((a, b) => b.stats.gold - a.stats.gold || b.stats.silver - a.stats.silver || b.stats.bronze - a.stats.bronze || a.stats.total - b.stats.total);

    const STATS_PAGE_SIZE = 10;
    const statsPageCount = Math.max(1, Math.ceil(topCompetitors.length / STATS_PAGE_SIZE));
    const safeStatsPage = Math.min(statsPage, statsPageCount - 1);
    const visibleCompetitors = topCompetitors.slice(safeStatsPage * STATS_PAGE_SIZE, (safeStatsPage + 1) * STATS_PAGE_SIZE);

    const pickedClub = isAdmin ? clubs.find(c => String(c.id) === String(adminClubId)) : null;
    const clubName = isAdmin ? (pickedClub?.name || 'All clubs') : (user?.club?.name || 'Club');

    // Events feed: belts + competitions filtered by date
    const eventsThreshold = (() => {
        const today = new Date();
        if (eventsFilter === '30days') {
            const t = new Date(today);
            t.setDate(t.getDate() - 30);
            return t.toISOString().slice(0, 10);
        }
        if (eventsFilter === '12months') {
            const t = new Date(today);
            t.setFullYear(t.getFullYear() - 1);
            return t.toISOString().slice(0, 10);
        }
        return null;
    })();

    const eventDateMatches = (dateStr) => {
        if (!dateStr) return false;
        const d = String(dateStr).slice(0, 10);
        if (eventsFilter === 'all') return true;
        if (eventsFilter === 'year') return d.startsWith(String(new Date().getFullYear()));
        if (eventsFilter === 'custom') return (!eventsFrom || d >= eventsFrom) && (!eventsTo || d <= eventsTo);
        if (eventsThreshold) return d >= eventsThreshold;
        return true;
    };

    const beltEvents = [];
    allMembers.forEach(m => {
        (m.belts || []).forEach(b => {
            if (eventDateMatches(b.graduation_date)) {
                beltEvents.push({ ...b, memberName: m.name, memberId: m.id, memberRole: m.role });
            }
        });
    });
    beltEvents.sort((a, b) => String(b.graduation_date || '').localeCompare(String(a.graduation_date || '')));

    const compEvents = clubCompetitions
        .filter(c => eventDateMatches(c.date))
        .slice()
        .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));

    const FilterChip = ({ value, label }) => (
        <button onClick={() => setEventsFilter(value)} style={{
            background: eventsFilter === value ? 'rgba(102,126,234,0.2)' : 'rgba(255,255,255,0.04)',
            border: `1px solid ${eventsFilter === value ? 'rgba(102,126,234,0.4)' : 'rgba(255,255,255,0.08)'}`,
            color: eventsFilter === value ? '#667eea' : '#888',
            borderRadius: '6px', padding: '0.3rem 0.6rem', fontSize: '0.8rem', cursor: 'pointer',
        }}>{label}</button>
    );

    const beltSwatch = (color) => {
        const map = {
            white: '#f0f0f0', yellow: '#f5d44a', orange: '#e08a3c', green: '#4a9d4a',
            blue: '#3a78c8', brown: '#7a4a2a', black: '#1a1a1a',
            'yellow-orange': 'linear-gradient(to right, #f5d44a 50%, #e08a3c 50%)',
            'orange-green': 'linear-gradient(to right, #e08a3c 50%, #4a9d4a 50%)',
            'green-blue': 'linear-gradient(to right, #4a9d4a 50%, #3a78c8 50%)',
        };
        return map[(color || '').toLowerCase()] || '#888';
    };

    const resultColor = (r) => {
        switch (r) {
            case 'gold': return '#ffd700';
            case 'silver': return '#c0c0c0';
            case 'bronze': return '#cd7f32';
            default: return '#888';
        }
    };

    return (
        <>
            {isAdmin && <AdminClubPicker clubs={clubs} value={adminClubId} onChange={onAdminClubChange} />}
            {pendingPhotos.length > 0 && (
                <Card>
                    <SectionHeader>
                        <SectionTitle>Photos awaiting approval ({pendingPhotos.length})</SectionTitle>
                    </SectionHeader>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '0.75rem' }}>
                        {pendingPhotos.map(p => (
                            <div key={p.id} style={{
                                background: 'rgba(255,255,255,0.04)',
                                border: '1px solid #facc15',
                                borderRadius: '8px',
                                overflow: 'hidden',
                                display: 'flex', flexDirection: 'column',
                            }}>
                                <a href={absoluteUrl(p.url)} target="_blank" rel="noopener noreferrer" style={{ display: 'block', aspectRatio: '1', overflow: 'hidden', background: '#000' }}>
                                    <img src={absoluteUrl(p.url)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                </a>
                                <div style={{ padding: '0.5rem 0.6rem', fontSize: '0.75rem', color: '#ddd' }}>
                                    <div style={{ fontWeight: 600, marginBottom: '0.15rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.competition_name}</div>
                                    <div style={{ color: '#9ca3af' }}>{p.uploader_name}</div>
                                </div>
                                <div style={{ display: 'flex', gap: '0.25rem', padding: '0 0.5rem 0.5rem' }}>
                                    <button onClick={() => approvePending(p)} style={{
                                        flex: 1, background: 'rgba(34,197,94,0.85)', color: '#fff', border: 'none',
                                        borderRadius: '4px', padding: '0.3rem', cursor: 'pointer',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem', fontSize: '0.75rem',
                                    }}>
                                        <FiCheck size={13} /> Approve
                                    </button>
                                    <button onClick={() => rejectPending(p)} title="Reject" style={{
                                        background: 'transparent', color: '#9ca3af', border: '1px solid rgba(255,255,255,0.1)',
                                        borderRadius: '4px', padding: '0.3rem 0.5rem', cursor: 'pointer',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem',
                                    }}>
                                        <FiX size={13} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>
            )}

            <Card>
                <SectionHeader>
                    <SectionTitle>Recent Events</SectionTitle>
                </SectionHeader>
                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '0.8rem' }}>
                    <FilterChip value="30days" label="Last 30 days" />
                    <FilterChip value="12months" label="Last 12 months" />
                    <FilterChip value="year" label={`This year (${new Date().getFullYear()})`} />
                    <FilterChip value="all" label="All time" />
                    <FilterChip value="custom" label="Custom" />
                    {eventsFilter === 'custom' && (
                        <>
                            <input type="date" value={eventsFrom} onChange={e => setEventsFrom(e.target.value)} style={{
                                background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '6px', padding: '0.3rem 0.5rem', color: '#fff', fontSize: '0.8rem', outline: 'none',
                            }} />
                            <span style={{ color: '#555' }}>-</span>
                            <input type="date" value={eventsTo} onChange={e => setEventsTo(e.target.value)} style={{
                                background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '6px', padding: '0.3rem 0.5rem', color: '#fff', fontSize: '0.8rem', outline: 'none',
                            }} />
                        </>
                    )}
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.8rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <button onClick={() => setEventsTab('belts')} style={{
                        background: 'none', border: 'none', cursor: 'pointer',
                        color: eventsTab === 'belts' ? '#667eea' : '#888',
                        borderBottom: `2px solid ${eventsTab === 'belts' ? '#667eea' : 'transparent'}`,
                        padding: '0.5rem 0.8rem', fontSize: '0.85rem', fontWeight: 500,
                    }}>New Belts ({beltEvents.length})</button>
                    <button onClick={() => setEventsTab('competitions')} style={{
                        background: 'none', border: 'none', cursor: 'pointer',
                        color: eventsTab === 'competitions' ? '#667eea' : '#888',
                        borderBottom: `2px solid ${eventsTab === 'competitions' ? '#667eea' : 'transparent'}`,
                        padding: '0.5rem 0.8rem', fontSize: '0.85rem', fontWeight: 500,
                    }}>Competitions ({compEvents.length})</button>
                </div>
                {eventsTab === 'belts' && (
                    beltEvents.length > 0 ? (
                        <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                            {beltEvents.map(b => (
                                <div key={`belt-${b.id}`} style={{
                                    display: 'flex', alignItems: 'center', gap: '0.7rem',
                                    padding: '0.6rem 0.5rem', borderBottom: '1px solid rgba(255,255,255,0.04)', fontSize: '0.85rem',
                                }}>
                                    <span style={{
                                        width: '14px', height: '14px', borderRadius: '50%',
                                        background: beltSwatch(b.color), border: '1px solid rgba(255,255,255,0.15)', flexShrink: 0,
                                    }} />
                                    <span onClick={() => viewStudent(b.memberId)} style={{ color: '#667eea', cursor: 'pointer', fontWeight: 500, minWidth: '120px' }}>
                                        {b.memberName}
                                        {b.memberRole === 'coach' && <span style={{ color: '#888', fontSize: '0.7rem', marginLeft: '0.3rem' }}>(coach)</span>}
                                    </span>
                                    <span style={{ color: '#fff', textTransform: 'capitalize', minWidth: '60px' }}>{b.color}</span>
                                    <span style={{ color: '#888', minWidth: '90px' }}>{b.graduation_date}</span>
                                    <span style={{ color: '#888', flex: 1, textAlign: 'right', fontSize: '0.8rem' }}>
                                        {b.examiner_name ? `by ${b.examiner_name}` : ''}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p style={{ color: '#555', fontSize: '0.85rem', fontStyle: 'italic', margin: '0.5rem 0' }}>No belt graduations in this period</p>
                    )
                )}
                {eventsTab === 'competitions' && (
                    compEvents.length > 0 ? (
                        <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                            {compEvents.map(c => (
                                <div key={`comp-${c.id}`} style={{
                                    display: 'flex', alignItems: 'center', gap: '0.7rem',
                                    padding: '0.6rem 0.5rem', borderBottom: '1px solid rgba(255,255,255,0.04)', fontSize: '0.85rem',
                                }}>
                                    <span onClick={() => viewStudent(c.user_id)} style={{ color: '#667eea', cursor: 'pointer', fontWeight: 500, minWidth: '120px' }}>
                                        {c.user_name}
                                    </span>
                                    <span style={{ color: '#fff', flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {c.link ? (
                                            <a href={c.link} target="_blank" rel="noreferrer" style={{ color: '#fff', textDecoration: 'none' }}
                                               onMouseOver={e => e.target.style.textDecoration = 'underline'}
                                               onMouseOut={e => e.target.style.textDecoration = 'none'}>{c.name}</a>
                                        ) : c.name}
                                    </span>
                                    <span style={{ color: '#888', minWidth: '90px', fontSize: '0.8rem' }}>{c.date}</span>
                                    <span style={{
                                        color: isUpcomingCompetition(c) ? '#38bdf8' : resultColor(c.result),
                                        fontWeight: 600,
                                        minWidth: '60px',
                                        textTransform: 'capitalize',
                                        textAlign: 'right',
                                    }}>{isUpcomingCompetition(c) ? 'Upcoming' : (c.result || '-')}</span>
                                    <button
                                        onClick={() => setPhotosModal({ eventName: c.name, eventDate: c.date, name: c.name })}
                                        title="Photos"
                                        style={{
                                            background: 'transparent', border: 'none',
                                            color: '#9ca3af', cursor: 'pointer',
                                            padding: '0.1rem 0.3rem', display: 'flex', alignItems: 'center',
                                        }}
                                    >
                                        <FiImage size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p style={{ color: '#555', fontSize: '0.85rem', fontStyle: 'italic', margin: '0.5rem 0' }}>No competitions in this period</p>
                    )
                )}
            </Card>

            <Card>
                <SectionHeader>
                    <SectionTitle>Top Competitors</SectionTitle>
                </SectionHeader>
                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '0.8rem' }}>
                    <button onClick={() => { setStatsFilter('year'); setStatsPage(0); }} style={{
                        background: statsFilter === 'year' ? 'rgba(102,126,234,0.2)' : 'rgba(255,255,255,0.04)',
                        border: `1px solid ${statsFilter === 'year' ? 'rgba(102,126,234,0.4)' : 'rgba(255,255,255,0.08)'}`,
                        color: statsFilter === 'year' ? '#667eea' : '#888',
                        borderRadius: '6px', padding: '0.3rem 0.6rem', fontSize: '0.8rem', cursor: 'pointer',
                    }}>{new Date().getFullYear()}</button>
                    <button onClick={() => { setStatsFilter('all'); setStatsPage(0); }} style={{
                        background: statsFilter === 'all' ? 'rgba(102,126,234,0.2)' : 'rgba(255,255,255,0.04)',
                        border: `1px solid ${statsFilter === 'all' ? 'rgba(102,126,234,0.4)' : 'rgba(255,255,255,0.08)'}`,
                        color: statsFilter === 'all' ? '#667eea' : '#888',
                        borderRadius: '6px', padding: '0.3rem 0.6rem', fontSize: '0.8rem', cursor: 'pointer',
                    }}>All time</button>
                    <button onClick={() => { setStatsFilter('custom'); setStatsPage(0); }} style={{
                        background: statsFilter === 'custom' ? 'rgba(102,126,234,0.2)' : 'rgba(255,255,255,0.04)',
                        border: `1px solid ${statsFilter === 'custom' ? 'rgba(102,126,234,0.4)' : 'rgba(255,255,255,0.08)'}`,
                        color: statsFilter === 'custom' ? '#667eea' : '#888',
                        borderRadius: '6px', padding: '0.3rem 0.6rem', fontSize: '0.8rem', cursor: 'pointer',
                    }}>Custom</button>
                    {statsFilter === 'custom' && (
                        <>
                            <input type="date" value={statsFrom} onChange={e => { setStatsFrom(e.target.value); setStatsPage(0); }} style={{
                                background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '6px', padding: '0.3rem 0.5rem', color: '#fff', fontSize: '0.8rem', outline: 'none',
                            }} />
                            <span style={{ color: '#555' }}>-</span>
                            <input type="date" value={statsTo} onChange={e => { setStatsTo(e.target.value); setStatsPage(0); }} style={{
                                background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '6px', padding: '0.3rem 0.5rem', color: '#fff', fontSize: '0.8rem', outline: 'none',
                            }} />
                        </>
                    )}
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '0.8rem' }}>
                    <span style={{ color: '#666', fontSize: '0.75rem', marginRight: '0.2rem' }}>Category:</span>
                    {Object.entries(CATEGORY_GROUPS).map(([key, { label }]) => (
                        <button key={key} onClick={() => { setCategoryFilter(key); setStatsPage(0); }} style={{
                            background: categoryFilter === key ? 'rgba(102,126,234,0.2)' : 'rgba(255,255,255,0.04)',
                            border: `1px solid ${categoryFilter === key ? 'rgba(102,126,234,0.4)' : 'rgba(255,255,255,0.08)'}`,
                            color: categoryFilter === key ? '#667eea' : '#888',
                            borderRadius: '6px', padding: '0.25rem 0.5rem', fontSize: '0.75rem', cursor: 'pointer',
                        }}>{label}</button>
                    ))}
                </div>
                {topCompetitors.length > 0 ? (
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>
                                <th style={{ color: '#666', fontSize: '0.7rem', textTransform: 'uppercase', textAlign: 'left', padding: '0.3rem 0.5rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>#</th>
                                <th style={{ color: '#666', fontSize: '0.7rem', textTransform: 'uppercase', textAlign: 'left', padding: '0.3rem 0.5rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>Name</th>
                                <th style={{ color: '#666', fontSize: '0.7rem', textTransform: 'uppercase', textAlign: 'center', padding: '0.3rem 0.5rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>Comps</th>
                                <th style={{ color: '#ffd700', fontSize: '0.7rem', textAlign: 'center', padding: '0.3rem 0.5rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>G</th>
                                <th style={{ color: '#c0c0c0', fontSize: '0.7rem', textAlign: 'center', padding: '0.3rem 0.5rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>S</th>
                                <th style={{ color: '#cd7f32', fontSize: '0.7rem', textAlign: 'center', padding: '0.3rem 0.5rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>B</th>
                            </tr>
                        </thead>
                        <tbody>
                            {visibleCompetitors.map((p, i) => (
                                <tr key={p.id}>
                                    <td style={{ color: '#555', padding: '0.3rem 0.5rem', fontSize: '0.8rem', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>{safeStatsPage * STATS_PAGE_SIZE + i + 1}</td>
                                    <td style={{ padding: '0.3rem 0.5rem', fontSize: '0.85rem', fontWeight: 500, borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                                        <span onClick={() => viewStudent(p.id)} style={{ color: '#667eea', cursor: 'pointer', textDecoration: 'none' }}
                                            onMouseOver={e => e.target.style.textDecoration = 'underline'}
                                            onMouseOut={e => e.target.style.textDecoration = 'none'}
                                        >{p.name}</span>
                                        {p.role === 'coach' && <span style={{ color: '#667eea', fontSize: '0.65rem', marginLeft: '0.3rem' }}>(coach)</span>}
                                    </td>
                                    <td style={{ color: '#888', padding: '0.3rem 0.5rem', fontSize: '0.8rem', textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>{p.stats.total}</td>
                                    <td style={{ color: p.stats.gold ? '#ffd700' : '#333', padding: '0.3rem 0.5rem', fontSize: '0.85rem', fontWeight: 600, textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>{p.stats.gold || '-'}</td>
                                    <td style={{ color: p.stats.silver ? '#c0c0c0' : '#333', padding: '0.3rem 0.5rem', fontSize: '0.85rem', fontWeight: 600, textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>{p.stats.silver || '-'}</td>
                                    <td style={{ color: p.stats.bronze ? '#cd7f32' : '#333', padding: '0.3rem 0.5rem', fontSize: '0.85rem', fontWeight: 600, textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>{p.stats.bronze || '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <p style={{ color: '#555', fontSize: '0.8rem', fontStyle: 'italic', margin: '0.3rem 0' }}>No competition data for this period</p>
                )}
                {statsPageCount > 1 && (() => {
                    const pagerBtn = (active, disabled) => ({
                        background: active ? 'rgba(102,126,234,0.2)' : 'rgba(255,255,255,0.04)',
                        border: `1px solid ${active ? 'rgba(102,126,234,0.4)' : 'rgba(255,255,255,0.08)'}`,
                        color: active ? '#667eea' : (disabled ? '#444' : '#888'),
                        borderRadius: '6px', padding: '0.25rem 0.55rem', fontSize: '0.75rem',
                        cursor: disabled ? 'default' : 'pointer', minWidth: '2rem',
                    });
                    return (
                        <div style={{ display: 'flex', gap: '0.3rem', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', marginTop: '0.8rem' }}>
                            <button disabled={safeStatsPage === 0} onClick={() => setStatsPage(safeStatsPage - 1)} style={pagerBtn(false, safeStatsPage === 0)}>&lsaquo;</button>
                            {Array.from({ length: statsPageCount }, (_, i) => (
                                <button key={i} onClick={() => setStatsPage(i)} style={pagerBtn(i === safeStatsPage, false)}>{i + 1}</button>
                            ))}
                            <button disabled={safeStatsPage === statsPageCount - 1} onClick={() => setStatsPage(safeStatsPage + 1)} style={pagerBtn(false, safeStatsPage === statsPageCount - 1)}>&rsaquo;</button>
                            <span style={{ color: '#555', fontSize: '0.7rem', marginLeft: '0.4rem' }}>
                                {safeStatsPage * STATS_PAGE_SIZE + 1}-{Math.min((safeStatsPage + 1) * STATS_PAGE_SIZE, topCompetitors.length)} of {topCompetitors.length}
                            </span>
                        </div>
                    );
                })()}
            </Card>

            <Card>
                <SectionHeader>
                    <SectionTitle>{isAdmin && !adminClubId ? 'Students in all clubs' : `${clubName} Students`}</SectionTitle>
                    <AddBtn onClick={() => setShowAddStudent(true)}>
                        <FiPlus size={14} /> Add Student
                    </AddBtn>
                </SectionHeader>
                {students.length > 0 && (
                    <input
                        type="search"
                        value={studentSearch}
                        onChange={e => setStudentSearch(e.target.value)}
                        placeholder="Search students..."
                        style={{
                            width: '100%', boxSizing: 'border-box',
                            background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '8px', padding: '0.5rem 0.8rem',
                            color: '#fff', fontSize: '0.85rem', outline: 'none',
                            marginBottom: '0.8rem',
                        }}
                    />
                )}
                {students.length > 0 ? (() => {
                    const q = studentSearch.trim().toLowerCase();
                    const filtered = q ? students.filter(s => (s.name || '').toLowerCase().includes(q)) : students;
                    if (filtered.length === 0) {
                        return <EmptyState>No students match "{studentSearch}"</EmptyState>;
                    }
                    const renderStudent = (student) => {
                            const s = getPersonStats(student);
                            return (
                                <StudentCard key={student.id} onClick={() => viewStudent(student.id)}>
                                    <CardHeader>
                                        <MiniAvatar>
                                            {student.photo_url
                                                ? <img src={student.photo_url.startsWith('http') ? student.photo_url : `${API_BASE}${student.photo_url}`} alt={student.name} />
                                                : student.name?.charAt(0)?.toUpperCase()
                                            }
                                        </MiniAvatar>
                                        <div>
                                            <CardName>{student.name}</CardName>
                                            <CardSub>
                                                {(student.belts || []).length} belts
                                                {s.total > 0 && ` | ${s.total} comps`}
                                                {s.medals > 0 && ` | ${s.medals} medals`}
                                            </CardSub>
                                        </div>
                                        <RemoveBtn onClick={(e) => { e.stopPropagation(); setConfirmRemove({ id: student.id, name: student.name, clubName: student.club?.name }); }} title="Remove student">
                                            <FiTrash2 size={14} />
                                        </RemoveBtn>
                                    </CardHeader>
                                </StudentCard>
                            );
                    };
                    if (isAdmin && !adminClubId) {
                        const byClub = {};
                        filtered.forEach(st => { const k = st.club?.name || 'No club'; (byClub[k] = byClub[k] || []).push(st); });
                        const names = Object.keys(byClub).sort((a, b) => a === 'No club' ? 1 : b === 'No club' ? -1 : a.localeCompare(b));
                        return names.map(n => (
                            <div key={n} style={{ marginBottom: '1.4rem' }}>
                                <GroupLabel>{n}<span>{byClub[n].length}</span></GroupLabel>
                                <StudentGrid>{byClub[n].map(renderStudent)}</StudentGrid>
                            </div>
                        ));
                    }
                    return <StudentGrid>{filtered.map(renderStudent)}</StudentGrid>;
                })() : (
                    <EmptyState>No students assigned yet</EmptyState>
                )}
            </Card>

            {showAddStudent && (
                <AddStudentModal
                    clubs={isAdmin ? clubs : null}
                    defaultClubId={adminClubId}
                    onClose={() => setShowAddStudent(false)}
                    onAdded={() => { setShowAddStudent(false); refreshAll(); }}
                />
            )}

            {confirmRemove && (
                <Overlay onClick={() => setConfirmRemove(null)}>
                    <Modal onClick={e => e.stopPropagation()} style={{ maxWidth: '380px', textAlign: 'center' }}>
                        <ModalTitle>Remove Student</ModalTitle>
                        <p style={{ color: '#ff6b6b', margin: '0 0 1.5rem' }}>
                            Are you sure you want to remove <strong style={{ color: '#fff' }}>{confirmRemove.name}</strong> from {confirmRemove.clubName || user?.club?.name || 'the club'}?
                        </p>
                        <ButtonRow>
                            <CancelBtn type="button" onClick={() => setConfirmRemove(null)}>Cancel</CancelBtn>
                            <button
                                onClick={removeStudent}
                                style={{
                                    flex: 1, padding: '0.8rem', fontWeight: 600,
                                    background: 'rgba(255,107,107,0.2)', border: '1px solid rgba(255,107,107,0.3)',
                                    color: '#ff6b6b', borderRadius: '10px', cursor: 'pointer',
                                }}
                            >
                                Yes, Remove
                            </button>
                        </ButtonRow>
                    </Modal>
                </Overlay>
            )}

            {photosModal && (
                <CompetitionPhotosModal
                    eventName={photosModal.eventName}
                    eventDate={photosModal.eventDate}
                    competitionName={photosModal.name}
                    onClose={() => {
                        setPhotosModal(null);
                        fetchPendingPhotos();
                    }}
                />
            )}
        </>
    );
};

const AddStudentToComp = ({ comp, students, onAdded }) => {
    const [selectedId, setSelectedId] = useState('');
    const [adding, setAdding] = useState(false);

    const participantIds = comp.participants.map(p => p.studentId);
    const available = students.filter(s => !participantIds.includes(s.id));

    if (available.length === 0) return null;

    const handleAdd = async () => {
        if (!selectedId) return;
        setAdding(true);
        try {
            await apiRequest('/coach/competitions', {
                method: 'POST',
                body: JSON.stringify({
                    name: comp.name,
                    date: comp.date,
                    link: comp.link || '',
                    category: '',
                    student_ids: [parseInt(selectedId)],
                }),
            });
            setSelectedId('');
            onAdded();
        } catch {}
        setAdding(false);
    };

    return (
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.8rem', alignItems: 'center' }}>
            <select
                value={selectedId}
                onChange={e => setSelectedId(e.target.value)}
                style={{
                    flex: 1, background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: '8px', padding: '0.5rem 0.7rem',
                    color: '#fff', fontSize: '0.85rem', outline: 'none',
                }}
            >
                <option value="" style={{ background: '#1a1a2e' }}>Add participant...</option>
                {available.map(s => (
                    <option key={s.id} value={s.id} style={{ background: '#1a1a2e' }}>{s.name}{s._type === 'coach' ? ' (coach)' : ''}</option>
                ))}
            </select>
            <AddBtn onClick={handleAdd} disabled={adding || !selectedId} style={{ padding: '0.5rem 0.8rem', fontSize: '0.8rem' }}>
                <FiPlus size={13} /> {adding ? 'Adding...' : 'Add'}
            </AddBtn>
        </div>
    );
};

const CompetitionForm = ({ students, onClose, onSave }) => {
    const [name, setName] = useState('');
    const [date, setDate] = useState('');
    const [link, setLink] = useState('');
    const [category, setCategory] = useState('');
    const [selectedIds, setSelectedIds] = useState([]);
    const [search, setSearch] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const filtered = students.filter(s =>
        s.name.toLowerCase().includes(search.toLowerCase())
    );

    const toggleStudent = (id) => {
        setSelectedIds(prev =>
            prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
        );
    };

    const selectAll = () => {
        setSelectedIds(
            selectedIds.length === students.length ? [] : students.map(s => s.id)
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSaving(true);
        try {
            await apiRequest('/coach/competitions', {
                method: 'POST',
                body: JSON.stringify({
                    name,
                    date,
                    link,
                    category,
                    student_ids: selectedIds,
                }),
            });
            onSave();
        } catch (err) {
            setError(err.message || 'Failed to create competition');
        }
        setSaving(false);
    };

    return (
        <Overlay onClick={onClose}>
            <Modal onClick={e => e.stopPropagation()}>
                <ModalTitle>Add Competition</ModalTitle>
                <Form onSubmit={handleSubmit}>
                    {error && <ErrorMsg>{error}</ErrorMsg>}
                    <div>
                        <Label>Competition Name</Label>
                        <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Västgötaserien 1 2026 Skövde" required />
                    </div>
                    <div>
                        <Label>Date</Label>
                        <Input type="date" value={date} onChange={e => setDate(e.target.value)} required />
                    </div>
                    <div>
                        <Label>Link (optional)</Label>
                        <Input value={link} onChange={e => setLink(e.target.value)} placeholder="https://smoothcomp.com/..." />
                    </div>
                    <div>
                        <Label>Category (optional)</Label>
                        <Input value={category} onChange={e => setCategory(e.target.value)} placeholder="e.g. PU13, FU11" />
                    </div>
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <Label style={{ margin: 0 }}>Participants {selectedIds.length > 0 && `(${selectedIds.length})`}</Label>
                            <SelectAllBtn onClick={selectAll}>
                                {selectedIds.length === students.length ? 'Deselect all' : 'Select all'}
                            </SelectAllBtn>
                        </div>
                        <Input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search by name..."
                            style={{ marginBottom: '0.5rem', padding: '0.6rem 0.8rem', fontSize: '0.9rem' }}
                        />
                        <StudentCheckList style={{ maxHeight: '250px' }}>
                            {filtered.map(s => (
                                <CheckItem key={s.id} checked={selectedIds.includes(s.id)}>
                                    <input
                                        type="checkbox"
                                        checked={selectedIds.includes(s.id)}
                                        onChange={() => toggleStudent(s.id)}
                                    />
                                    {s.name}
                                    {s._type === 'coach' && <span style={{ color: '#667eea', fontSize: '0.75rem', marginLeft: '0.3rem' }}>(coach)</span>}
                                </CheckItem>
                            ))}
                            {filtered.length === 0 && <span style={{ color: '#666', fontSize: '0.85rem', padding: '0.5rem' }}>No matches</span>}
                        </StudentCheckList>
                    </div>
                    <ButtonRow>
                        <CancelBtn type="button" onClick={onClose}>Cancel</CancelBtn>
                        <SaveBtn type="submit" disabled={saving}>
                            {saving ? 'Creating...' : `Add for ${selectedIds.length} student${selectedIds.length !== 1 ? 's' : ''}`}
                        </SaveBtn>
                    </ButtonRow>
                </Form>
            </Modal>
        </Overlay>
    );
};

const CreateStudentRow = styled.div`
    display: flex;
    gap: 0.6rem;
    margin-bottom: 1rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
`;

const AddStudentModal = ({ onClose, onAdded, clubs = null, defaultClubId = '' }) => {
    const { user } = useAuth();
    // clubs is only given for an admin, who belongs to no club and so has to say
    // which club a new student goes into.
    const [clubId, setClubId] = useState(defaultClubId);
    const [available, setAvailable] = useState([]);
    const [loadingStudents, setLoadingStudents] = useState(true);
    const [adding, setAdding] = useState(null);
    const [newName, setNewName] = useState('');
    const [creating, setCreating] = useState(false);

    useEffect(() => {
        if (clubs) { setLoadingStudents(false); return; }
        apiRequest('/coach/available-students')
            .then(data => { setAvailable(data); setLoadingStudents(false); })
            .catch(() => setLoadingStudents(false));
        // Loads once when the modal opens; the clubs prop doesn't change while it is open.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const addStudent = async (studentId) => {
        setAdding(studentId);
        try {
            await apiRequest('/coach/add-student', {
                method: 'POST',
                body: JSON.stringify({ student_id: studentId }),
            });
            setAvailable(prev => prev.filter(s => s.id !== studentId));
            onAdded();
        } catch {
            // ignore
        }
        setAdding(null);
    };

    const createStudent = async () => {
        if (!newName.trim()) return;
        setCreating(true);
        try {
            await apiRequest('/coach/create-student', {
                method: 'POST',
                body: JSON.stringify({ name: newName.trim(), ...(clubs ? { club_id: Number(clubId) } : {}) }),
            });
            setNewName('');
            onAdded();
        } catch {
            // ignore
        }
        setCreating(false);
    };

    return (
        <Overlay onClick={onClose}>
            <Modal onClick={e => e.stopPropagation()}>
                <ModalTitle>Add Student</ModalTitle>

                <Label>Create new student</Label>
                <CreateStudentRow style={{ borderBottom: 'none', paddingBottom: 0, marginBottom: '0.5rem' }}>
                    <Input
                        value={newName}
                        onChange={e => setNewName(e.target.value)}
                        placeholder="Student name"
                        onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), createStudent())}
                        style={{ flex: 1 }}
                    />
                    <AddBtn onClick={createStudent} disabled={creating || !newName.trim() || (clubs && !clubId)} style={{ whiteSpace: 'nowrap' }}>
                        <FiUserPlus size={14} /> {creating ? 'Creating...' : 'Create'}
                    </AddBtn>
                </CreateStudentRow>

                {clubs ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.8rem', paddingLeft: '0.2rem', flexWrap: 'wrap' }}>
                        <Label style={{ margin: 0, fontSize: '0.8rem' }}>Club:</Label>
                        <select
                            value={clubId}
                            onChange={e => setClubId(e.target.value)}
                            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', padding: '0.4rem 0.6rem', color: '#fff', fontSize: '0.85rem', maxWidth: '100%' }}
                        >
                            <option value="" style={{ color: '#000' }}>Choose a club...</option>
                            {clubs.map(c => <option key={c.id} value={String(c.id)} style={{ color: '#000' }}>{clubOptionLabel(c)}</option>)}
                        </select>
                    </div>
                ) : user?.club && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.8rem', paddingLeft: '0.2rem' }}>
                        <Label style={{ margin: 0, fontSize: '0.8rem' }}>Club:</Label>
                        <span style={{ color: '#667eea', fontSize: '0.85rem', fontWeight: 500 }}>{user.club.name}</span>
                    </div>
                )}

                {!clubs && <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', margin: '0.8rem 0' }} />}

                {!clubs && <Label>Or add existing student</Label>}
                {clubs ? null : loadingStudents ? (
                    <EmptyState>Loading...</EmptyState>
                ) : available.length > 0 ? (
                    <StudentCheckList style={{ maxHeight: '300px' }}>
                        {available.map(s => (
                            <CheckItem key={s.id} as="div" style={{ justifyContent: 'space-between' }}>
                                <span style={{ color: '#fff' }}>{s.name}</span>
                                <AddBtn
                                    onClick={() => addStudent(s.id)}
                                    disabled={adding === s.id}
                                    style={{ padding: '0.3rem 0.7rem', fontSize: '0.8rem' }}
                                >
                                    <FiUserPlus size={13} /> {adding === s.id ? 'Adding...' : 'Add'}
                                </AddBtn>
                            </CheckItem>
                        ))}
                    </StudentCheckList>
                ) : (
                    <EmptyState>No other registered students available</EmptyState>
                )}
                <ButtonRow style={{ marginTop: '1rem' }}>
                    <CancelBtn onClick={onClose}>Close</CancelBtn>
                </ButtonRow>
            </Modal>
        </Overlay>
    );
};

export default CoachDashboard;
