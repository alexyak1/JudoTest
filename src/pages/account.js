import React, { useCallback, useState } from 'react';
import styled from 'styled-components';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import StudentProfile from '../components/AccountComponents/StudentProfile';
import CoachDashboard from '../components/AccountComponents/CoachDashboard';
import AdminDashboard from '../components/AccountComponents/AdminDashboard';
import CoachesList from '../components/AccountComponents/CoachesList';
import ClubPage from '../components/AccountComponents/ClubPage';
import RankingPage from '../components/AccountComponents/RankingPage';
import PendingRequests from '../components/AccountComponents/PendingRequests';
import ClubApplicationNotice from '../components/AccountComponents/ClubApplicationNotice';
import { useSeo } from "../utils/seo";

// Coaches, admins and club members get tabs full of tables and card grids, so
// they get a wider page. A student with only a profile keeps the narrow column.
const Container = styled.div`
    max-width: ${p => p.$wide ? '1280px' : '900px'};
    margin: 0 auto;
    padding: 2rem;
    min-height: calc(100vh - 170px);

    @media (max-width: 768px) {
        padding: 1rem;
    }
`;

const PageTitle = styled.h1`
    color: #ffffff;
    font-size: 2rem;
    font-weight: 700;
    margin-bottom: 2rem;
    font-family: 'Inter', sans-serif;
`;

const TabBar = styled.div`
    display: flex;
    gap: 0.5rem;
    margin-bottom: 2rem;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
`;

const Tab = styled.button`
    background: ${p => p.active ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'rgba(255, 255, 255, 0.05)'};
    border: 1px solid ${p => p.active ? 'transparent' : 'rgba(255, 255, 255, 0.1)'};
    color: #ffffff;
    border-radius: 10px;
    padding: 0.6rem 1.2rem;
    font-size: 0.9rem;
    font-weight: ${p => p.active ? '600' : '400'};
    cursor: pointer;
    transition: all 0.3s;
    font-family: 'Inter', sans-serif;
    white-space: nowrap;

    &:hover {
        border-color: #667eea;
    }
`;

export default function Account() {
    useSeo({
        title: 'Your account | JudoQuiz',
        description: 'Account page on JudoQuiz, the free judo technique quiz.',
        path: '/account',
        noindex: true,
    });

    const { user, refreshUser, updateUser, isCoach, isAdmin } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();
    // An admin belongs to no club: which club the Students and Club tabs show ('' = all).
    const [adminClubId, setAdminClubId] = useState('');

    const activeTab = searchParams.get('tab') || 'profile';
    const studentId = searchParams.get('student');

    const setActiveTab = useCallback((tab) => {
        setSearchParams({ tab });
    }, [setSearchParams]);

    const setStudentView = useCallback((id) => {
        if (id) {
            setSearchParams({ tab: 'students', student: id });
        } else {
            setSearchParams({ tab: 'students' });
        }
    }, [setSearchParams]);

    if (!user) return null;

    const hasClub = user.club_id && user.club_status === 'approved';
    const showTabs = isCoach || isAdmin || hasClub;

    return (
        <Container $wide={showTabs}>
            <PageTitle>My Account</PageTitle>

            {showTabs && (
                <TabBar>
                    <Tab active={activeTab === 'profile'} onClick={() => setActiveTab('profile')}>
                        My Profile
                    </Tab>
                    {(isCoach || isAdmin || hasClub) && (
                        <Tab active={activeTab === 'club'} onClick={() => setActiveTab('club')}>
                            Club
                        </Tab>
                    )}
                    {!isCoach && !isAdmin && hasClub && (
                        <Tab active={activeTab === 'ranking'} onClick={() => setActiveTab('ranking')}>
                            Ranking
                        </Tab>
                    )}
                    {isCoach && (
                        <Tab active={activeTab === 'students'} onClick={() => setActiveTab('students')}>
                            Students
                        </Tab>
                    )}
                    {isCoach && (
                        <Tab active={activeTab === 'coaches'} onClick={() => setActiveTab('coaches')}>
                            Coaches
                        </Tab>
                    )}
                    {isAdmin && (
                        <Tab active={activeTab === 'admin'} onClick={() => setActiveTab('admin')}>
                            Admin
                        </Tab>
                    )}
                </TabBar>
            )}

            <ClubApplicationNotice user={user} />

            {activeTab === 'profile' && (
                <>
                    {(isAdmin || (isCoach && user.club_status === 'approved')) && <PendingRequests />}
                    <StudentProfile user={user} isOwnProfile={true} onUpdate={refreshUser} onUpdateUser={updateUser} />
                </>
            )}

            {activeTab === 'club' && (isCoach || isAdmin || hasClub) && (
                <ClubPage adminClubId={adminClubId} onAdminClubChange={setAdminClubId} />
            )}

            {activeTab === 'ranking' && !isCoach && !isAdmin && hasClub && (
                <RankingPage />
            )}

            {activeTab === 'students' && isCoach && (
                <CoachDashboard studentId={studentId} onStudentChange={setStudentView} adminClubId={adminClubId} onAdminClubChange={setAdminClubId} />
            )}

            {activeTab === 'coaches' && isCoach && (
                <CoachesList />
            )}

            {activeTab === 'admin' && isAdmin && (
                <AdminDashboard />
            )}
        </Container>
    );
}
