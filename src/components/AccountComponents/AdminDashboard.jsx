import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FiPlus, FiTrash2, FiGitMerge, FiMail, FiCheck, FiX, FiChevronDown, FiSend } from 'react-icons/fi';
import { apiRequest } from '../../utils/api';
import StudentProfile from './StudentProfile';
import MergeModal from './MergeModal';
import { clubOptionLabel } from './AdminClubPicker';

const Table = styled.table`
    width: 100%;
    border-collapse: collapse;
`;

const Th = styled.th`
    color: #a0a0a0;
    font-weight: 500;
    text-align: left;
    padding: 0.8rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    font-size: 0.85rem;
`;

const Td = styled.td`
    color: #ffffff;
    padding: 0.8rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    font-size: 0.9rem;
`;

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

const RoleSelect = styled.select`
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 6px;
    padding: 0.4rem 0.6rem;
    color: #ffffff;
    font-size: 0.85rem;
    outline: none;
    cursor: pointer;
    &:focus { border-color: #667eea; }
    option { background: #1a1a2e; }
`;

const ClubSelect = styled(RoleSelect)``;

const ViewBtn = styled.button`
    background: rgba(102, 126, 234, 0.15);
    border: 1px solid rgba(102, 126, 234, 0.3);
    color: #667eea;
    border-radius: 6px;
    padding: 0.3rem 0.7rem;
    font-size: 0.85rem;
    cursor: pointer;
    transition: all 0.3s;
    &:hover { background: rgba(102, 126, 234, 0.25); }
`;

// Sends a new email-verification link. Amber like the "Not verified" badge, and
// green once the server has accepted the send.
const ResendBtn = styled(ViewBtn)`
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    white-space: nowrap;
    background: ${p => p.$sent ? 'rgba(74, 222, 128, 0.12)' : 'rgba(245, 158, 11, 0.12)'};
    border-color: ${p => p.$sent ? 'rgba(74, 222, 128, 0.3)' : 'rgba(245, 158, 11, 0.3)'};
    color: ${p => p.$sent ? '#4ade80' : '#f59e0b'};
    &:hover { background: ${p => p.$sent ? 'rgba(74, 222, 128, 0.2)' : 'rgba(245, 158, 11, 0.22)'}; }
    &:disabled { opacity: 0.6; cursor: wait; }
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

const EmptyState = styled.p`
    color: #666;
    font-style: italic;
`;

const ClubItem = styled.div`
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
`;

const ClubRow = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.4rem 1rem;
    padding: 0.6rem 0.8rem;
`;

// The club name is a button: it opens the club's details underneath the row.
const ClubToggle = styled.button`
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.2rem 0;
    width: 100%;
    background: none;
    border: none;
    padding: 0;
    text-align: left;
    font: inherit;
    cursor: pointer;
    &:hover span:first-of-type { text-decoration: underline; }
    &:focus-visible { outline: 2px solid #667eea; outline-offset: 3px; border-radius: 4px; }
`;

const Chevron = styled(FiChevronDown)`
    flex-shrink: 0;
    margin-right: 0.5rem;
    color: #888;
    transition: transform 0.2s;
    transform: ${p => p.$open ? 'rotate(180deg)' : 'none'};
`;

const DetailPanel = styled.div`
    margin: 0 0.8rem 0.8rem;
    padding: 0.9rem 1rem;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 10px;
    color: #cccccc;
    font-size: 0.85rem;
    line-height: 1.5;
`;

const DetailGrid = styled.div`
    display: grid;
    grid-template-columns: max-content 1fr;
    gap: 0.4rem 1.2rem;
    align-items: baseline;

    @media (max-width: 600px) {
        grid-template-columns: 1fr;
        gap: 0;
        dt { margin-top: 0.5rem; }
    }
`;

const DetailLabel = styled.dt`
    color: #888;
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
`;

const DetailValue = styled.dd`
    margin: 0;
    color: #ffffff;
    overflow-wrap: anywhere;
`;

const VerifiedChip = styled.span`
    margin-left: 0.5rem;
    padding: 0.1rem 0.5rem;
    border-radius: 999px;
    font-size: 0.7rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: ${p => p.$ok ? '#4ade80' : '#f59e0b'};
    background: ${p => p.$ok ? 'rgba(74, 222, 128, 0.12)' : 'rgba(245, 158, 11, 0.12)'};
`;

const DetailWarning = styled.div`
    margin-top: 0.8rem;
    padding: 0.5rem 0.8rem;
    color: #f5c26b;
    background: rgba(245, 158, 11, 0.08);
    border-left: 3px solid rgba(245, 158, 11, 0.6);
    border-radius: 4px;
`;

const FilterBar = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
    margin: 0.8rem 0 0.4rem;
`;

const FilterLabel = styled.label`
    color: #a0a0a0;
    font-size: 0.8rem;
    margin-right: 0.1rem;
`;

// A little room between the club select and the status chips.
const FilterGap = styled.span`
    width: 0.6rem;
`;

const FilterChip = styled.button`
    background: ${p => p.$active ? 'rgba(102, 126, 234, 0.25)' : 'rgba(255, 255, 255, 0.06)'};
    border: 1px solid ${p => p.$active ? 'rgba(102, 126, 234, 0.6)' : 'rgba(255, 255, 255, 0.12)'};
    color: ${p => p.$active ? '#ffffff' : '#a0a0a0'};
    border-radius: 999px;
    padding: 0.25rem 0.8rem;
    font-size: 0.8rem;
    cursor: pointer;
    transition: all 0.2s;
    &:hover { border-color: #667eea; color: #fff; }
`;

const UserStateChip = styled.span`
    display: inline-block;
    padding: 0.1rem 0.5rem;
    border-radius: 999px;
    font-size: 0.7rem;
    font-weight: 600;
    white-space: nowrap;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: ${p => ({ verified: '#4ade80', unverified: '#f59e0b' }[p.$state] || '#888')};
    background: ${p => ({ verified: 'rgba(74, 222, 128, 0.12)', unverified: 'rgba(245, 158, 11, 0.12)' }[p.$state] || 'rgba(255, 255, 255, 0.06)')};
`;

const MemberList = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    max-height: 9rem;
    overflow-y: auto;
`;

const MemberChip = styled.span`
    padding: 0.15rem 0.6rem;
    border-radius: 999px;
    font-size: 0.8rem;
    color: #ddd;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.08);
`;

const ClubName = styled.span`
    color: #ffffff;
    font-size: 0.95rem;
`;

const ClubCount = styled.span`
    color: #a0a0a0;
    font-size: 0.8rem;
    margin-left: 0.5rem;
`;

const DeleteBtn = styled.button`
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

const AppRow = styled.div`
    padding: 0.9rem 0.8rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    &:last-child { border-bottom: none; }
`;

const AppTop = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
    flex-wrap: wrap;
`;

const AppMeta = styled.div`
    color: #a0a0a0;
    font-size: 0.85rem;
    line-height: 1.6;
    margin-top: 0.2rem;
`;

const AppNotes = styled.div`
    color: #cccccc;
    font-size: 0.85rem;
    line-height: 1.5;
    margin-top: 0.5rem;
    padding: 0.5rem 0.8rem;
    background: rgba(255, 255, 255, 0.04);
    border-left: 3px solid rgba(102, 126, 234, 0.5);
    border-radius: 4px;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
`;

const AppActions = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
`;

const ApproveBtn = styled.button`
    background: rgba(74, 222, 128, 0.15);
    border: 1px solid rgba(74, 222, 128, 0.3);
    color: #4ade80;
    border-radius: 8px;
    padding: 0.4rem 0.9rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 0.3rem;
    font-size: 0.85rem;
    font-weight: 600;
    &:hover { background: rgba(74, 222, 128, 0.25); }
    &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

const RejectBtn = styled(ApproveBtn)`
    background: rgba(255, 107, 107, 0.12);
    border-color: rgba(255, 107, 107, 0.3);
    color: #ff6b6b;
    &:hover { background: rgba(255, 107, 107, 0.22); }
`;

const StatusChip = styled.span`
    margin-left: 0.5rem;
    padding: 0.1rem 0.5rem;
    border-radius: 999px;
    font-size: 0.7rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: ${p => p.$rejected ? '#ff6b6b' : '#f59e0b'};
    background: ${p => p.$rejected ? 'rgba(255, 107, 107, 0.12)' : 'rgba(245, 158, 11, 0.12)'};
`;

const AddRow = styled.div`
    display: flex;
    gap: 0.6rem;
    margin-top: 1rem;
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

const AddBtn = styled.button`
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border: none;
    color: #fff;
    border-radius: 8px;
    padding: 0.6rem 1rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 0.3rem;
    font-size: 0.85rem;
    font-weight: 500;
    white-space: nowrap;
    &:hover { opacity: 0.85; }
    &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

const StatRow = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
    gap: 0.5rem;
    margin-bottom: 1rem;
`;

const StatCard = styled.div`
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 8px;
    padding: 0.6rem;
    text-align: center;
`;

const StatValue = styled.div`
    color: ${p => p.color || '#fff'};
    font-size: 1.5rem;
    font-weight: 700;
`;

const StatLabel = styled.div`
    color: #888;
    font-size: 0.65rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    margin-top: 0.1rem;
`;

const ActivityTable = styled.table`
    width: 100%;
    border-collapse: collapse;
    font-size: 0.8rem;
`;

const ActivityTh = styled.th`
    color: #666;
    font-weight: 500;
    text-align: left;
    padding: 0.3rem 0.5rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    font-size: 0.7rem;
    text-transform: uppercase;
`;

const ActivityTd = styled.td`
    color: #ddd;
    padding: 0.3rem 0.5rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.03);
`;

const InviteOverlay = styled.div`
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    background: rgba(0, 0, 0, 0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
`;

const InviteModal = styled.div`
    background: #1a1a2e;
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 16px;
    padding: 2rem;
    max-width: 450px;
    width: 90%;
`;

const InviteTitle = styled.h3`
    color: #fff;
    margin: 0 0 0.5rem 0;
    display: flex;
    align-items: center;
    gap: 0.5rem;
`;

const InviteLabel = styled.label`
    color: #ccc;
    font-size: 0.85rem;
    display: block;
    margin-bottom: 0.4rem;
`;

const InviteBtnRow = styled.div`
    display: flex;
    gap: 0.6rem;
    justify-content: flex-end;
    margin-top: 1rem;
`;

const InviteConfirmBtn = styled.button`
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border: none;
    color: #fff;
    border-radius: 8px;
    padding: 0.6rem 1.2rem;
    cursor: pointer;
    font-size: 0.9rem;
    font-weight: 500;
    &:hover { opacity: 0.85; }
    &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

const InviteCancelBtn = styled.button`
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.15);
    color: #a0a0a0;
    border-radius: 8px;
    padding: 0.6rem 1.2rem;
    cursor: pointer;
    font-size: 0.9rem;
    &:hover { border-color: #667eea; color: #fff; }
`;

const MergeBtn = styled.button`
    background: rgba(102, 126, 234, 0.15);
    border: 1px solid rgba(102, 126, 234, 0.3);
    color: #667eea;
    border-radius: 8px;
    padding: 0.6rem 1rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.85rem;
    font-weight: 500;
    white-space: nowrap;
    transition: all 0.3s;
    &:hover { background: rgba(102, 126, 234, 0.25); }
`;

const MergeDesc = styled.p`
    color: #a0a0a0;
    font-size: 0.85rem;
    margin: 0;
    line-height: 1.5;
`;

const AdminDashboard = () => {
    const [users, setUsers] = useState([]);
    const [clubs, setClubs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [dashboard, setDashboard] = useState(null);
    const [selectedUser, setSelectedUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [newClubName, setNewClubName] = useState('');
    const [mergeOpen, setMergeOpen] = useState(false);
    const [inviteUser, setInviteUser] = useState(null);
    const [inviteClubId, setInviteClubId] = useState('');
    const [inviteStatus, setInviteStatus] = useState(null);
    const [inviteSending, setInviteSending] = useState(false);
    // The club whose details are open, and what the server said about each club
    // opened so far ({ loading } while it is on its way, { error } if it failed).
    const [openClubId, setOpenClubId] = useState(null);
    const [clubDetails, setClubDetails] = useState({});
    // Which accounts the All Users table lists: all, verified, unverified, noemail.
    const [userFilter, setUserFilter] = useState('all');
    // Which club the All Users table lists: '' = every club, 'none' = people in no club, else a club id.
    const [userClubFilter, setUserClubFilter] = useState('');
    // Verification emails sent from this page: user id -> 'sending' | 'sent'.
    const [resendState, setResendState] = useState({});

    const fetchData = async () => {
        try {
            const [usersData, clubsData, dashData, appsData] = await Promise.all([
                apiRequest('/admin/users'),
                apiRequest('/admin/clubs'),
                apiRequest('/admin/dashboard'),
                // Not essential: a failure here (for instance a frontend that is
                // ahead of the backend) must not blank the rest of the dashboard.
                apiRequest('/admin/club-applications').catch(() => []),
            ]);
            setUsers(usersData);
            setClubs(clubsData);
            setDashboard(dashData);
            setApplications(appsData);
        } catch {
            // ignore
        }
        setLoading(false);
    };

    useEffect(() => { fetchData(); }, []);

    const handleRoleChange = async (userId, newRole) => {
        try {
            await apiRequest(`/admin/users/${userId}/role`, {
                method: 'PUT',
                body: JSON.stringify({ role: newRole }),
            });
            fetchData();
        } catch {
            // ignore
        }
    };

    const handleClubChange = async (userId, clubId) => {
        try {
            await apiRequest(`/admin/users/${userId}/club`, {
                method: 'PUT',
                body: JSON.stringify({ club_id: clubId ? parseInt(clubId) : null }),
            });
            fetchData();
        } catch {
            // ignore
        }
    };

    const viewUserProfile = async (userId) => {
        try {
            const data = await apiRequest(`/coach/students/${userId}`);
            setSelectedUser(data);
        } catch {
            // ignore
        }
    };

    const resendVerification = async (user) => {
        setResendState(prev => ({ ...prev, [user.id]: 'sending' }));
        try {
            await apiRequest(`/admin/users/${user.id}/resend-verification`, { method: 'POST' });
            setResendState(prev => ({ ...prev, [user.id]: 'sent' }));
        } catch (err) {
            setResendState(prev => {
                const next = { ...prev };
                delete next[user.id];
                return next;
            });
            alert(err.message || 'Could not send the email');
        }
    };

    const sendClubInvite = async () => {
        if (!inviteUser || !inviteClubId) return;
        const club = clubs.find(c => c.id === parseInt(inviteClubId));
        setInviteSending(true);
        setInviteStatus(null);
        try {
            await apiRequest('/admin/invite-to-club', {
                method: 'POST',
                body: JSON.stringify({ user_id: inviteUser.id, club_id: parseInt(inviteClubId) }),
            });
            setInviteStatus({ ok: true, msg: `Invite sent to ${inviteUser.name} for "${club?.name}"` });
        } catch (err) {
            setInviteStatus({ ok: false, msg: err.message || 'Failed to send invite' });
        }
        setInviteSending(false);
    };

    const closeInvite = () => {
        setInviteUser(null);
        setInviteClubId('');
        setInviteStatus(null);
    };

    const createClub = async () => {
        if (!newClubName.trim()) return;
        try {
            await apiRequest('/admin/clubs', {
                method: 'POST',
                body: JSON.stringify({ name: newClubName.trim() }),
            });
            setNewClubName('');
            fetchData();
        } catch {
            // ignore
        }
    };

    // Approving lists the club publicly (its applicant is already the coach and
    // may have filled it in); rejecting keeps it private and tells the applicant.
    // The row updates at once and goes back if the server says no. `target` is a
    // queue row or a club from the Clubs list.
    const reviewClub = async (target, action) => {
        if (action === 'reject' && !window.confirm(
            `Reject "${target.name}"? It stays private. ${target.applicant_name || 'The applicant'} keeps their account and what they've added, and is told by email.`
        )) {
            return;
        }
        const previousApps = applications;
        const previousClubs = clubs;
        const status = action === 'approve' ? 'approved' : 'rejected';
        setApplications(prev => prev.filter(a => a.id !== target.id));
        setClubs(prev => prev.map(c => c.id === target.id ? { ...c, status } : c));
        try {
            await apiRequest(`/admin/clubs/${target.id}/${action}`, { method: 'PUT' });
            fetchData();
        } catch (err) {
            setApplications(previousApps);
            setClubs(previousClubs);
            alert(err.message || `Could not ${action} the club`);
        }
    };

    // One club is open at a time. The details are fetched on every open, so an
    // applicant who confirmed their email a minute ago shows up as verified; the
    // copy from the last time stays on screen until the new one arrives.
    const toggleClub = async (clubId) => {
        if (openClubId === clubId) {
            setOpenClubId(null);
            return;
        }
        setOpenClubId(clubId);
        setClubDetails(prev => ({ ...prev, [clubId]: { ...prev[clubId], loading: true, error: '' } }));
        try {
            const data = await apiRequest(`/admin/clubs/${clubId}`);
            setClubDetails(prev => ({ ...prev, [clubId]: { data } }));
        } catch (err) {
            setClubDetails(prev => ({ ...prev, [clubId]: { ...prev[clubId], loading: false, error: err.message || 'Could not load the club' } }));
        }
    };

    const deleteClub = async (clubId) => {
        try {
            await apiRequest(`/admin/clubs/${clubId}`, { method: 'DELETE' });
            fetchData();
        } catch {
            // ignore
        }
    };

    if (selectedUser) {
        return (
            <>
                <BackBtn onClick={() => setSelectedUser(null)}>Back to Users</BackBtn>
                <StudentProfile user={selectedUser} isOwnProfile={false} canEdit={true} />
            </>
        );
    }

    if (loading) return <EmptyState>Loading...</EmptyState>;

    // Someone with no email can't sign in at all (a profile a coach added, or a
    // coach an admin made), so they aren't "not verified": nobody has been asked.
    const accountState = (u) => !u.email ? 'noemail' : u.email_verified ? 'verified' : 'unverified';
    const userFilters = [
        { key: 'all', label: 'All' },
        { key: 'verified', label: 'Verified' },
        { key: 'unverified', label: 'Not verified' },
        { key: 'noemail', label: 'No email' },
    ];
    const accountStateLabel = { verified: 'Verified', unverified: 'Not verified', noemail: 'No email' };
    // A club that was deleted while it was selected no longer filters anything.
    const clubFilter = userClubFilter === '' || userClubFilter === 'none' || clubs.some(c => String(c.id) === userClubFilter)
        ? userClubFilter : '';
    const sortedClubs = [...clubs].sort((a, b) => a.name.localeCompare(b.name));
    // The status counts follow the club, so "Not verified (2)" is about the club on screen.
    const clubUsers = clubFilter === '' ? users
        : clubFilter === 'none' ? users.filter(u => !u.club_id)
        : users.filter(u => String(u.club_id) === clubFilter);
    const userFilterCount = (key) => key === 'all' ? clubUsers.length : clubUsers.filter(u => accountState(u) === key).length;
    const visibleUsers = userFilter === 'all' ? clubUsers : clubUsers.filter(u => accountState(u) === userFilter);

    const getUserCountForClub = (clubId) => users.filter(u => u.club_id === clubId).length;
    // Who the applicant has already put in their club, not counting themself.
    const addedByApplicant = (app) => users.filter(u => u.club_id === app.id && u.id !== app.applicant_id).length;

    // Newest of the two timestamps: last_seen_at is missing for users who
    // haven't hit the API since the field was introduced.
    const lastActive = (u) => {
        if (!u.last_seen_at) return u.last_login_at || null;
        if (!u.last_login_at) return u.last_seen_at;
        return new Date(u.last_seen_at) > new Date(u.last_login_at) ? u.last_seen_at : u.last_login_at;
    };

    const formatDate = (d) => {
        if (!d) return 'Never';
        const date = new Date(d);
        const now = new Date();
        const diff = now - date;
        if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
        if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`;
        return date.toLocaleDateString();
    };

    const renderClubDetails = (state) => {
        if (!state || (state.loading && !state.data)) {
            return <DetailPanel>Loading...</DetailPanel>;
        }
        if (!state.data) {
            return <DetailPanel style={{ color: '#ff6b6b' }}>{state.error}</DetailPanel>;
        }
        const d = state.data;
        const a = d.applicant;
        return (
            <DetailPanel>
                <DetailGrid>
                    <DetailLabel>Created by</DetailLabel>
                    <DetailValue>
                        {a ? (
                            <>
                                {a.name} &middot; {a.email || 'no email'}
                                <VerifiedChip $ok={a.email_verified}>
                                    {a.email_verified ? 'email confirmed' : 'email not confirmed'}
                                </VerifiedChip>
                            </>
                        ) : (
                            <span style={{ color: '#888' }}>Not recorded (added by an admin, or the account was deleted)</span>
                        )}
                    </DetailValue>
                    {a && (
                        <>
                            <DetailLabel>Account</DetailLabel>
                            <DetailValue>
                                {a.role}, signed up {new Date(a.created_at).toLocaleDateString()}
                                {', last login '}{a.last_login_at ? formatDate(a.last_login_at) : 'never'}
                            </DetailValue>
                        </>
                    )}
                    {d.applied_at && (
                        <>
                            <DetailLabel>Applied</DetailLabel>
                            <DetailValue>{new Date(d.applied_at).toLocaleString()}</DetailValue>
                        </>
                    )}
                    {d.city && (
                        <>
                            <DetailLabel>City</DetailLabel>
                            <DetailValue>{d.city}</DetailValue>
                        </>
                    )}
                    <DetailLabel>Members</DetailLabel>
                    <DetailValue>
                        {d.members.length === 0 ? (
                            <span style={{ color: '#888' }}>Nobody yet</span>
                        ) : (
                            <MemberList>
                                {d.members.map(m => (
                                    <MemberChip key={m.id}>
                                        {m.name}
                                        {m.role !== 'student' && <> &middot; {m.role}</>}
                                        {m.pending && <> &middot; requested</>}
                                    </MemberChip>
                                ))}
                            </MemberList>
                        )}
                    </DetailValue>
                </DetailGrid>
                {d.notes && <AppNotes>{d.notes}</AppNotes>}
                {a && !a.email_verified && d.status !== 'approved' && (
                    <DetailWarning>
                        {a.name} hasn't confirmed their email, so they can't sign in yet and this club isn't in the
                        review queue. If the address isn't real, nobody will; delete the club and the account.
                    </DetailWarning>
                )}
            </DetailPanel>
        );
    };

    return (
        <>
            <Card>
                <SectionHeader>
                    <SectionTitle>
                        Club applications{applications.length > 0 && ` (${applications.length})`}
                    </SectionTitle>
                </SectionHeader>
                {applications.length === 0 ? (
                    <MergeDesc>No clubs are waiting for approval.</MergeDesc>
                ) : applications.map(app => (
                    <AppRow key={app.id}>
                        <AppTop>
                            <div>
                                <ClubName style={{ fontWeight: 600 }}>{app.name}</ClubName>
                                {app.city && <ClubCount>{app.city}</ClubCount>}
                                <AppMeta>
                                    {app.applicant_name} &middot; {app.applicant_email}
                                    {app.applied_at && <> &middot; applied {new Date(app.applied_at).toLocaleDateString()}</>}
                                    {addedByApplicant(app) > 0 && <> &middot; {addedByApplicant(app)} {addedByApplicant(app) === 1 ? 'member' : 'members'} added so far</>}
                                </AppMeta>
                            </div>
                            <AppActions>
                                <ApproveBtn onClick={() => reviewClub(app, 'approve')}>
                                    <FiCheck size={14} /> Approve
                                </ApproveBtn>
                                <RejectBtn onClick={() => reviewClub(app, 'reject')}>
                                    <FiX size={14} /> Reject
                                </RejectBtn>
                            </AppActions>
                        </AppTop>
                        {app.notes && <AppNotes>{app.notes}</AppNotes>}
                    </AppRow>
                ))}
                {applications.length > 0 && (
                    <MergeDesc style={{ marginTop: '0.8rem' }}>
                        The applicant is already the coach and can use the club. Approving lists it publicly,
                        so others can find and join it and its TV slideshow link works.
                    </MergeDesc>
                )}
            </Card>

            {dashboard && (
                <Card>
                    <SectionHeader>
                        <SectionTitle>User Activity</SectionTitle>
                    </SectionHeader>
                    <StatRow>
                        <StatCard>
                            <StatValue>{dashboard.total_users}</StatValue>
                            <StatLabel>Total Users</StatLabel>
                        </StatCard>
                        <StatCard>
                            <StatValue color="#4a9eff">{dashboard.total_students}</StatValue>
                            <StatLabel>Students</StatLabel>
                        </StatCard>
                        <StatCard>
                            <StatValue color="#667eea">{dashboard.total_coaches}</StatValue>
                            <StatLabel>Coaches</StatLabel>
                        </StatCard>
                        <StatCard>
                            <StatValue color="#4ade80">{dashboard.active_this_week}</StatValue>
                            <StatLabel>Active 7d</StatLabel>
                        </StatCard>
                        <StatCard>
                            <StatValue color="#f59e0b">{dashboard.active_this_month}</StatValue>
                            <StatLabel>Active 30d</StatLabel>
                        </StatCard>
                        <StatCard>
                            <StatValue color="#ff6b6b">{dashboard.never_logged_in}</StatValue>
                            <StatLabel>Never Active</StatLabel>
                        </StatCard>
                    </StatRow>
                    <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
                        <ActivityTable>
                            <thead>
                                <tr>
                                    <ActivityTh>Name</ActivityTh>
                                    <ActivityTh>Role</ActivityTh>
                                    <ActivityTh>Club</ActivityTh>
                                    <ActivityTh>Last Seen</ActivityTh>
                                    <ActivityTh>Last Login</ActivityTh>
                                    <ActivityTh>Joined</ActivityTh>
                                </tr>
                            </thead>
                            <tbody>
                                {(dashboard.users || []).map(u => (
                                    <tr key={u.id}>
                                        <ActivityTd>
                                            <a href={`/account?tab=students&student=${u.id}`} style={{ color: '#667eea', textDecoration: 'none' }}
                                                onMouseOver={e => e.target.style.textDecoration = 'underline'}
                                                onMouseOut={e => e.target.style.textDecoration = 'none'}
                                            >{u.name}</a>
                                        </ActivityTd>
                                        <ActivityTd style={{ textTransform: 'capitalize' }}>{u.role}</ActivityTd>
                                        <ActivityTd>{u.club_name || '-'}</ActivityTd>
                                        <ActivityTd style={{ color: lastActive(u) ? '#4ade80' : '#ff6b6b' }}>
                                            {formatDate(lastActive(u))}
                                        </ActivityTd>
                                        <ActivityTd style={{ color: '#888' }}>
                                            {formatDate(u.last_login_at)}
                                        </ActivityTd>
                                        <ActivityTd style={{ color: '#888' }}>{new Date(u.created_at).toLocaleDateString()}</ActivityTd>
                                    </tr>
                                ))}
                            </tbody>
                        </ActivityTable>
                    </div>
                </Card>
            )}

            <Card>
                <SectionHeader>
                    <SectionTitle>Clubs</SectionTitle>
                </SectionHeader>
                {clubs.map(club => (
                    <ClubItem key={club.id}>
                    <ClubRow>
                        <div style={{ flex: '1 1 12rem', minWidth: 0 }}>
                            <ClubToggle
                                type="button"
                                onClick={() => toggleClub(club.id)}
                                aria-expanded={openClubId === club.id}
                                title="Show who created this club"
                            >
                                <Chevron size={14} $open={openClubId === club.id} />
                                <ClubName>{club.name}</ClubName>
                                {club.status && club.status !== 'approved' && (
                                    <StatusChip $rejected={club.status === 'rejected'}>{club.status}</StatusChip>
                                )}
                                <ClubCount>({getUserCountForClub(club.id)} members)</ClubCount>
                            </ClubToggle>
                        </div>
                        <AppActions style={{ alignItems: 'center' }}>
                            {club.status === 'pending' && applications.some(a => a.id === club.id) && (
                                <>
                                    <ApproveBtn onClick={() => reviewClub(club, 'approve')}>
                                        <FiCheck size={14} /> Approve
                                    </ApproveBtn>
                                    <RejectBtn onClick={() => reviewClub(club, 'reject')}>
                                        <FiX size={14} /> Reject
                                    </RejectBtn>
                                </>
                            )}
                            {club.status === 'pending' && !applications.some(a => a.id === club.id) && (
                                <ClubCount style={{ marginLeft: 0 }}>Waiting for the applicant to confirm their email</ClubCount>
                            )}
                            {club.status === 'rejected' && (
                                <ApproveBtn onClick={() => reviewClub(club, 'approve')}>
                                    <FiCheck size={14} /> Approve
                                </ApproveBtn>
                            )}
                            <DeleteBtn onClick={() => deleteClub(club.id)} title="Delete club">
                                <FiTrash2 size={14} />
                            </DeleteBtn>
                        </AppActions>
                    </ClubRow>
                    {openClubId === club.id && renderClubDetails(clubDetails[club.id])}
                    </ClubItem>
                ))}
                <AddRow>
                    <Input
                        value={newClubName}
                        onChange={e => setNewClubName(e.target.value)}
                        placeholder="New club name"
                        onKeyDown={e => e.key === 'Enter' && createClub()}
                    />
                    <AddBtn onClick={createClub} disabled={!newClubName.trim()}>
                        <FiPlus size={14} /> Add Club
                    </AddBtn>
                </AddRow>
            </Card>

            <Card>
                <SectionHeader>
                    <SectionTitle>Merge Accounts</SectionTitle>
                    <MergeBtn onClick={() => setMergeOpen(true)}>
                        <FiGitMerge size={14} /> Merge Users
                    </MergeBtn>
                </SectionHeader>
                <MergeDesc>
                    When a coach created a profile and the person later registered themselves, merge them here. The user-created account keeps its name, email, photo, and login. You pick which belts and competitions to keep.
                </MergeDesc>
            </Card>

            {mergeOpen && (
                <MergeModal
                    users={users}
                    onClose={() => setMergeOpen(false)}
                    onMerged={fetchData}
                />
            )}

            <Card>
                <SectionTitle>All Users</SectionTitle>
                <FilterBar role="group" aria-label="Filter users">
                    <FilterLabel htmlFor="user-club-filter">Club</FilterLabel>
                    <ClubSelect
                        id="user-club-filter"
                        value={clubFilter}
                        onChange={e => setUserClubFilter(e.target.value)}
                    >
                        <option value="">All clubs</option>
                        <option value="none">No club</option>
                        {sortedClubs.map(c => (
                            <option key={c.id} value={String(c.id)}>{clubOptionLabel(c)}</option>
                        ))}
                    </ClubSelect>
                    <FilterGap />
                    {userFilters.map(f => (
                        <FilterChip
                            key={f.key}
                            type="button"
                            $active={userFilter === f.key}
                            aria-pressed={userFilter === f.key}
                            onClick={() => setUserFilter(f.key)}
                        >
                            {f.label} ({userFilterCount(f.key)})
                        </FilterChip>
                    ))}
                </FilterBar>
                <div style={{ overflowX: 'auto' }}>
                    <Table>
                        <thead>
                            <tr>
                                <Th>Name</Th>
                                <Th>Email</Th>
                                <Th>Status</Th>
                                <Th>Club</Th>
                                <Th>Role</Th>
                                <Th></Th>
                            </tr>
                        </thead>
                        <tbody>
                            {visibleUsers.length === 0 && (
                                <tr>
                                    <Td colSpan={6} style={{ color: '#888', fontStyle: 'italic' }}>No users match these filters.</Td>
                                </tr>
                            )}
                            {visibleUsers.map(user => (
                                <tr key={user.id}>
                                    <Td>{user.name}</Td>
                                    <Td>
                                        <input
                                            defaultValue={user.email || ''}
                                            placeholder="no email"
                                            style={{
                                                background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.1)',
                                                color: '#fff', fontSize: '0.85rem', padding: '0.2rem 0', width: '100%', minWidth: '120px', outline: 'none',
                                            }}
                                            onFocus={e => e.target.style.borderBottomColor = '#667eea'}
                                            onBlur={async (e) => {
                                                e.target.style.borderBottomColor = 'rgba(255,255,255,0.1)';
                                                const newEmail = e.target.value.trim().toLowerCase();
                                                if (newEmail === (user.email || '').toLowerCase()) return;
                                                try {
                                                    await apiRequest(`/admin/users/${user.id}/email`, {
                                                        method: 'PUT',
                                                        body: JSON.stringify({ email: newEmail }),
                                                    });
                                                    fetchData();
                                                } catch (err) {
                                                    e.target.value = user.email || '';
                                                    alert(err.message || 'Failed to update email');
                                                }
                                            }}
                                            onKeyDown={e => { if (e.key === 'Enter') e.target.blur(); }}
                                        />
                                    </Td>
                                    <Td>
                                        <UserStateChip $state={accountState(user)}>
                                            {accountStateLabel[accountState(user)]}
                                        </UserStateChip>
                                    </Td>
                                    <Td>
                                        <ClubSelect
                                            value={user.club_id || ''}
                                            onChange={e => handleClubChange(user.id, e.target.value)}
                                        >
                                            <option value="">No club</option>
                                            {clubs.map(c => (
                                                <option key={c.id} value={c.id}>{c.name}</option>
                                            ))}
                                        </ClubSelect>
                                    </Td>
                                    <Td>
                                        <RoleSelect
                                            value={user.role}
                                            onChange={e => handleRoleChange(user.id, e.target.value)}
                                        >
                                            <option value="student">Student</option>
                                            <option value="coach">Coach</option>
                                            <option value="admin">Admin</option>
                                        </RoleSelect>
                                    </Td>
                                    <Td>
                                        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                                            <ViewBtn onClick={() => viewUserProfile(user.id)}>View</ViewBtn>
                                            {accountState(user) === 'unverified' && user.has_password && (
                                                <ResendBtn
                                                    $sent={resendState[user.id] === 'sent'}
                                                    disabled={resendState[user.id] === 'sending'}
                                                    onClick={() => resendVerification(user)}
                                                    title={`Email a new verification link to ${user.email}`}
                                                >
                                                    {resendState[user.id] === 'sent'
                                                        ? <><FiCheck size={12} /> Sent</>
                                                        : <><FiSend size={12} /> {resendState[user.id] === 'sending' ? 'Sending...' : 'Resend verification'}</>}
                                                </ResendBtn>
                                            )}
                                            {user.email && (
                                                <ViewBtn onClick={() => { setInviteUser(user); setInviteClubId(''); }} title="Invite to club">
                                                    <FiMail size={12} /> Invite
                                                </ViewBtn>
                                            )}
                                            <ViewBtn onClick={async () => {
                                                if (!window.confirm(`Delete ${user.name}? This removes all their data permanently.`)) return;
                                                try {
                                                    await apiRequest(`/admin/users/${user.id}`, { method: 'DELETE' });
                                                    fetchData();
                                                } catch {}
                                            }} style={{ background: 'rgba(255,107,107,0.15)', border: '1px solid rgba(255,107,107,0.3)', color: '#ff6b6b' }}>
                                                Delete
                                            </ViewBtn>
                                        </div>
                                    </Td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </div>
            </Card>

            {inviteUser && (
                <InviteOverlay onClick={closeInvite}>
                    <InviteModal onClick={e => e.stopPropagation()}>
                        {inviteStatus?.ok ? (
                            <>
                                <InviteTitle style={{ color: '#4ade80' }}><FiMail size={18} /> Invite Sent</InviteTitle>
                                <p style={{ color: '#4ade80', margin: '1rem 0', fontSize: '0.95rem' }}>{inviteStatus.msg}</p>
                                <InviteBtnRow>
                                    <InviteConfirmBtn onClick={closeInvite}>Done</InviteConfirmBtn>
                                </InviteBtnRow>
                            </>
                        ) : (
                            <>
                                <InviteTitle><FiMail size={18} /> Invite to Club</InviteTitle>
                                <MergeDesc style={{ marginBottom: '1rem' }}>
                                    Send a club invitation email to <strong style={{ color: '#fff' }}>{inviteUser.name}</strong> ({inviteUser.email}).
                                    When they click the link, they'll automatically join the selected club.
                                </MergeDesc>
                                <InviteLabel>Select club:</InviteLabel>
                                <ClubSelect
                                    value={inviteClubId}
                                    onChange={e => setInviteClubId(e.target.value)}
                                    style={{ width: '100%', marginBottom: '1rem' }}
                                >
                                    <option value="">Choose a club...</option>
                                    {clubs.filter(c => c.status === 'approved').map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </ClubSelect>
                                {inviteStatus && !inviteStatus.ok && (
                                    <p style={{ color: '#ff6b6b', fontSize: '0.85rem', margin: '0 0 1rem' }}>{inviteStatus.msg}</p>
                                )}
                                <InviteBtnRow>
                                    <InviteCancelBtn onClick={closeInvite}>Cancel</InviteCancelBtn>
                                    <InviteConfirmBtn disabled={!inviteClubId || inviteSending} onClick={sendClubInvite}>
                                        {inviteSending ? 'Sending...' : 'Send Invite'}
                                    </InviteConfirmBtn>
                                </InviteBtnRow>
                            </>
                        )}
                    </InviteModal>
                </InviteOverlay>
            )}
        </>
    );
};

export default AdminDashboard;
