import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FiTrash2, FiPlus, FiUserPlus } from 'react-icons/fi';
import { apiRequest } from '../../utils/api';
import { useAuth } from '../../hooks/useAuth';
import StudentProfile from './StudentProfile';
import { API_BASE } from "../../utils/apiBase";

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

const SectionTitle = styled.h3`
    color: #ffffff;
    font-family: 'Inter', sans-serif;
    margin: 0 0 1rem 0;
`;

const CoachGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: 1rem;

    @media (max-width: 768px) {
        grid-template-columns: 1fr;
    }
`;

const CoachCard = styled.div`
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

const Avatar = styled.div`
    width: 45px;
    height: 45px;
    border-radius: 50%;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    font-weight: 600;
    flex-shrink: 0;
    overflow: hidden;

    img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
`;

const CoachName = styled.div`
    color: #ffffff;
    font-weight: 600;
    font-family: 'Inter', sans-serif;
`;

const CoachEmail = styled.div`
    color: #a0a0a0;
    font-size: 0.8rem;
`;

const RoleBadge = styled.span`
    background: ${p => p.role === 'admin' ? '#764ba2' : '#667eea'};
    color: #fff;
    padding: 0.15rem 0.5rem;
    border-radius: 12px;
    font-size: 0.7rem;
    font-weight: 600;
    text-transform: uppercase;
    margin-left: 0.4rem;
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

const DeleteBtn = styled.button`
    background: rgba(255, 107, 107, 0.15);
    border: 1px solid rgba(255, 107, 107, 0.3);
    color: #ff6b6b;
    border-radius: 6px;
    padding: 0.3rem 0.7rem;
    font-size: 0.8rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 0.3rem;
    margin-top: 0.8rem;
    &:hover { background: rgba(255, 107, 107, 0.25); }
`;

const EmptyState = styled.p`
    color: #666;
    font-style: italic;
`;

const SectionHeader = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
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
    &:hover { opacity: 0.85; }
    &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

const CreateRow = styled.div`
    display: flex;
    gap: 0.6rem;
    margin-bottom: 1rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
`;

const Input = styled.input`
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 8px;
    padding: 0.6rem 1rem;
    color: #ffffff;
    font-size: 0.9rem;
    outline: none;
    flex: 1;
    &:focus { border-color: #667eea; }
    &::placeholder { color: #555; }
`;

const GroupBlock = styled.div`
    & + & { margin-top: 1.8rem; }
`;

const GroupHeader = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
    margin-bottom: 0.9rem;
    padding-bottom: 0.5rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
`;

const GroupName = styled.h4`
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.3rem 0.7rem;
    margin: 0;
    color: #ffffff;
    font-family: 'Inter', sans-serif;
    font-size: 1.05rem;
`;

const GroupCount = styled.span`
    color: #888;
    font-size: 0.8rem;
    font-weight: 400;
`;

const StatusChip = styled.span`
    padding: 0.1rem 0.5rem;
    border-radius: 999px;
    font-size: 0.7rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: ${p => p.$rejected ? '#ff6b6b' : '#f59e0b'};
    background: ${p => p.$rejected ? 'rgba(255, 107, 107, 0.12)' : 'rgba(245, 158, 11, 0.12)'};
`;

const SmallAddBtn = styled(AddBtn)`
    padding: 0.35rem 0.8rem;
    font-size: 0.8rem;
`;

const CoachesList = () => {
    const { user, isAdmin, isCoach } = useAuth();
    const [coaches, setCoaches] = useState([]);
    const [clubs, setClubs] = useState([]);
    const [selectedCoach, setSelectedCoach] = useState(null);
    const [loading, setLoading] = useState(true);
    // Admin only: id of the club whose "add coach" row is open.
    const [createFor, setCreateFor] = useState(null);
    const [newName, setNewName] = useState('');
    const [creating, setCreating] = useState(false);

    const fetchCoaches = async () => {
        try {
            if (isAdmin) {
                // The admin sees every club's coaches; a coach sees their own club's.
                const [coachData, clubData] = await Promise.all([
                    apiRequest('/admin/coaches'),
                    apiRequest('/admin/clubs'),
                ]);
                setCoaches(coachData);
                setClubs(clubData);
            } else {
                setCoaches(await apiRequest('/coach/club-coaches'));
            }
        } catch {
            // ignore
        }
        setLoading(false);
    };

    useEffect(() => { fetchCoaches(); }, []);

    const viewCoach = async (id) => {
        try {
            const data = await apiRequest(`/coach/club-coaches/${id}`);
            setSelectedCoach(data);
        } catch {
            // ignore
        }
    };

    const createCoach = async (clubId) => {
        if (!newName.trim()) return;
        setCreating(true);
        try {
            await apiRequest('/admin/create-coach', {
                method: 'POST',
                body: JSON.stringify({ name: newName.trim(), club_id: clubId }),
            });
            setNewName('');
            setCreateFor(null);
            fetchCoaches();
        } catch {}
        setCreating(false);
    };

    const removeCoach = async (id) => {
        if (!window.confirm('Are you sure you want to remove this coach from the club?')) return;
        // Move the coach to "No club" at once; put them back if the server refuses.
        const previous = coaches;
        setCoaches(prev => prev.map(c => c.id === id ? { ...c, club_id: null, club: null } : c));
        try {
            await apiRequest(`/admin/users/${id}/club`, {
                method: 'PUT',
                body: JSON.stringify({ club_id: null }),
            });
        } catch {
            setCoaches(previous);
        }
    };

    if (selectedCoach) {
        return (
            <>
                <BackBtn onClick={() => setSelectedCoach(null)}>Back to Coaches</BackBtn>
                <StudentProfile user={selectedCoach} isOwnProfile={false} canEdit={isAdmin || isCoach} />
            </>
        );
    }

    if (loading) return <EmptyState>Loading coaches...</EmptyState>;

    const renderCoach = (coach) => (
        <CoachCard key={coach.id} onClick={() => viewCoach(coach.id)}>
            <CardHeader>
                <Avatar>
                    {coach.photo_url
                        ? <img src={coach.photo_url.startsWith('http') ? coach.photo_url : `${API_BASE}${coach.photo_url}`} alt={coach.name} />
                        : coach.name?.charAt(0)?.toUpperCase()
                    }
                </Avatar>
                <div>
                    <CoachName>
                        {coach.name}
                        <RoleBadge role={coach.role}>{coach.role}</RoleBadge>
                    </CoachName>
                    {coach.email && <CoachEmail>{coach.email}</CoachEmail>}
                </div>
            </CardHeader>
            {isAdmin && coach.club_id && coach.id !== user?.id && (
                <DeleteBtn onClick={(e) => { e.stopPropagation(); removeCoach(coach.id); }}>
                    <FiTrash2 size={13} /> Remove from club
                </DeleteBtn>
            )}
        </CoachCard>
    );

    if (isAdmin) {
        const clubIds = new Set(clubs.map(c => c.id));
        const groups = [...clubs]
            .sort((a, b) => a.name.localeCompare(b.name))
            .map(club => ({ club, members: coaches.filter(c => c.club_id === club.id) }));
        // Coaches with no club, or whose club has since been deleted.
        const unassigned = coaches.filter(c => !c.club_id || !clubIds.has(c.club_id));
        const count = (n) => `${n} ${n === 1 ? 'coach' : 'coaches'}`;

        return (
            <Card>
                <SectionHeader>
                    <SectionTitle style={{ margin: 0 }}>Coaches by club</SectionTitle>
                </SectionHeader>
                {groups.map(({ club, members }) => (
                    <GroupBlock key={club.id}>
                        <GroupHeader>
                            <GroupName>
                                {club.name}
                                <GroupCount>{count(members.length)}</GroupCount>
                                {club.status && club.status !== 'approved' && (
                                    <StatusChip $rejected={club.status === 'rejected'}>{club.status}</StatusChip>
                                )}
                            </GroupName>
                            <SmallAddBtn onClick={() => { setNewName(''); setCreateFor(createFor === club.id ? null : club.id); }}>
                                <FiPlus size={13} /> Add coach
                            </SmallAddBtn>
                        </GroupHeader>
                        {createFor === club.id && (
                            <CreateRow>
                                <Input
                                    autoFocus
                                    value={newName}
                                    onChange={e => setNewName(e.target.value)}
                                    placeholder={`Coach name (joins ${club.name})`}
                                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), createCoach(club.id))}
                                />
                                <AddBtn onClick={() => createCoach(club.id)} disabled={creating || !newName.trim()}>
                                    <FiUserPlus size={14} /> {creating ? 'Creating...' : 'Create'}
                                </AddBtn>
                            </CreateRow>
                        )}
                        {members.length > 0 ? (
                            <CoachGrid>{members.map(renderCoach)}</CoachGrid>
                        ) : (
                            <EmptyState style={{ margin: 0 }}>No coaches in this club yet</EmptyState>
                        )}
                    </GroupBlock>
                ))}
                {unassigned.length > 0 && (
                    <GroupBlock>
                        <GroupHeader>
                            <GroupName>
                                No club
                                <GroupCount>{count(unassigned.length)}</GroupCount>
                            </GroupName>
                        </GroupHeader>
                        <CoachGrid>{unassigned.map(renderCoach)}</CoachGrid>
                    </GroupBlock>
                )}
            </Card>
        );
    }

    const clubName = user?.club?.name;

    return (
        <Card>
            <SectionHeader>
                <SectionTitle>Coaches{clubName ? ` in ${clubName}` : ''}</SectionTitle>
            </SectionHeader>
            {coaches.length > 0 ? (
                <CoachGrid>{coaches.map(renderCoach)}</CoachGrid>
            ) : (
                <EmptyState>No coaches in this club yet</EmptyState>
            )}
        </Card>
    );
};

export default CoachesList;
