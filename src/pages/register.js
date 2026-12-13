import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import styled from 'styled-components';
import { useSeo } from "../utils/seo";
import { useAuth } from '../hooks/useAuth';

const Container = styled.div`
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: calc(100vh - 170px);
    padding: 2rem;

    @media (max-width: 768px) {
        padding: 1rem;
    }
`;

const Card = styled.div`
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 16px;
    padding: 2.5rem;
    width: 100%;
    max-width: 420px;
    backdrop-filter: blur(10px);
`;

const Title = styled.h1`
    color: #ffffff;
    font-size: 2rem;
    font-weight: 700;
    margin-bottom: 0.5rem;
    text-align: center;
    font-family: 'Inter', sans-serif;
`;

const Subtitle = styled.p`
    color: #a0a0a0;
    text-align: center;
    margin-bottom: 2rem;
    font-family: 'Inter', sans-serif;
`;

const Form = styled.form`
    display: flex;
    flex-direction: column;
    gap: 1.2rem;
`;

const Input = styled.input`
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 10px;
    padding: 0.9rem 1rem;
    color: #ffffff;
    font-size: 1rem;
    font-family: 'Inter', sans-serif;
    outline: none;
    transition: border-color 0.3s;
    &:focus { border-color: #667eea; }
    &::placeholder { color: #666; }
`;

const Button = styled.button`
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #ffffff;
    border: none;
    border-radius: 10px;
    padding: 0.9rem;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: opacity 0.3s;
    font-family: 'Inter', sans-serif;
    margin-top: 0.5rem;
    &:hover { opacity: 0.9; }
    &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

const ErrorMsg = styled.div`
    color: #ff6b6b;
    background: rgba(255, 107, 107, 0.1);
    border: 1px solid rgba(255, 107, 107, 0.2);
    border-radius: 8px;
    padding: 0.8rem;
    font-size: 0.9rem;
    text-align: center;
`;

const SuccessMsg = styled.div`
    color: #4ade80;
    background: rgba(74, 222, 128, 0.1);
    border: 1px solid rgba(74, 222, 128, 0.2);
    border-radius: 8px;
    padding: 1.2rem;
    text-align: center;
    font-size: 0.95rem;
    line-height: 1.5;
`;

const ResendLink = styled.span`
    color: #667eea;
    cursor: pointer;
    text-decoration: underline;
    &:hover { opacity: 0.8; }
`;

const BottomLink = styled.p`
    color: #a0a0a0;
    text-align: center;
    margin-top: 1.5rem;
    font-family: 'Inter', sans-serif;
    a {
        color: #667eea;
        text-decoration: none;
        font-weight: 600;
        &:hover { text-decoration: underline; }
    }
`;

const SectionLabel = styled.div`
    color: #a0a0a0;
    font-size: 0.8rem;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    margin-top: 0.4rem;
    font-family: 'Inter', sans-serif;
`;

const TextArea = styled(Input).attrs({ as: 'textarea', rows: 3 })`
    resize: vertical;
    min-height: 5rem;
`;

const Hint = styled.p`
    color: #777;
    font-size: 0.8rem;
    line-height: 1.5;
    margin: -0.6rem 0 0;
    font-family: 'Inter', sans-serif;
`;

const InfoMsg = styled.div`
    color: #f59e0b;
    background: rgba(245, 158, 11, 0.1);
    border: 1px solid rgba(245, 158, 11, 0.2);
    border-radius: 8px;
    padding: 1.2rem;
    text-align: center;
    font-size: 0.95rem;
    line-height: 1.5;
`;

// With club set this is the "register your club" page: the same account sign-up
// plus the club's details. The club is not public until a JudoQuiz admin has
// approved it, and the applicant only becomes its coach at that point.
export default function Register({ club = false }) {
    useSeo({
        title: club ? 'Register your club | JudoQuiz' : 'Create an account | JudoQuiz',
        description: 'Account page on JudoQuiz, the free judo technique quiz.',
        path: club ? '/register-club' : '/register',
        noindex: true,
    });

    const { user, loading: authLoading, refreshUser } = useAuth();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [clubName, setClubName] = useState('');
    const [clubCity, setClubCity] = useState('');
    const [clubNotes, setClubNotes] = useState('');
    const [error, setError] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [resending, setResending] = useState(false);
    const [resendResult, setResendResult] = useState(null);

    // Someone who is already signed in only needs to tell us about the club.
    const signedIn = club && !!user;

    const clubFields = { club_name: clubName, club_city: clubCity, club_notes: clubNotes };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!signedIn) {
            if (password !== confirmPassword) {
                setError('Passwords do not match');
                return;
            }
            if (password.length < 6) {
                setError('Password must be at least 6 characters');
                return;
            }
        }

        setSubmitting(true);
        try {
            if (signedIn) {
                const data = await apiRequest('/user/apply-club', {
                    method: 'POST',
                    body: JSON.stringify(clubFields),
                });
                // Starting a club makes them its coach, so the server sends a new
                // token that says so. Without it the old one would be refused.
                if (data?.token) localStorage.setItem('token', data.token);
                // Show the success screen before the user is refreshed: once they
                // are a coach, the "already a coach" notice below would flash first.
                setSubmitted(true);
                await refreshUser();
            } else {
                await apiRequest('/auth/register', {
                    method: 'POST',
                    body: JSON.stringify({ email, password, name, ...(club ? clubFields : {}) }),
                });
            }
            setSubmitted(true);
        } catch (err) {
            setError(err.message || (signedIn ? 'Could not send the application' : 'Registration failed'));
        }
        setSubmitting(false);
    };

    const handleResend = async () => {
        if (resending) return;
        setResending(true);
        setResendResult(null);
        try {
            await apiRequest('/auth/resend-verification', {
                method: 'POST',
                body: JSON.stringify({ email }),
            });
            setResendResult({ ok: true, text: 'Sent again. It can take a minute, and please check your spam folder.' });
        } catch (err) {
            setResendResult({ ok: false, text: err.message || 'Could not resend the email. Please try again.' });
        }
        setResending(false);
    };

    // Avoid flashing the full sign-up form at someone whose session is still loading.
    if (club && authLoading) return null;

    if (signedIn && !submitted && user.club_application?.status === 'pending') {
        return (
            <Container>
                <Card>
                    <Title>Application received</Title>
                    <InfoMsg>
                        <strong>{user.club_application.name}</strong> is waiting for review.
                        We'll email you at {user.email} as soon as it has been looked at.
                    </InfoMsg>
                    <BottomLink><Link to="/account">Back to my account</Link></BottomLink>
                </Card>
            </Container>
        );
    }

    if (submitted && signedIn) {
        return (
            <Container>
                <Card>
                    <Title>Your club is ready</Title>
                    <SuccessMsg>
                        <strong>{clubName}</strong> is set up and you are its coach. You can start adding
                        students, events and competitions right away.
                        <br /><br />
                        The club stays private until we've approved it, so nobody else can find or join it yet.
                        We'll email you when it's approved.
                    </SuccessMsg>
                    <BottomLink><Link to="/account">Go to my account</Link></BottomLink>
                </Card>
            </Container>
        );
    }

    if (signedIn && user.role !== 'student') {
        return (
            <Container>
                <Card>
                    <Title>Register your club</Title>
                    <InfoMsg>
                        Your account is already a {user.role} account. Coaches create their club from
                        the <Link to="/account?tab=club" style={{ color: '#f59e0b' }}>Club tab</Link>.
                    </InfoMsg>
                </Card>
            </Container>
        );
    }

    if (submitted) {
        return (
            <Container>
                <Card>
                    <Title>Check Your Email</Title>
                    <SuccessMsg>
                        We sent a verification link to <strong>{email}</strong>.
                        <br /><br />
                        Click the link in the email to verify your account.
                        {club && (
                            <>
                                <br /><br />
                                Then you can start adding students and events to <strong>{clubName}</strong> straight
                                away. It stays private until we've approved it, and we'll email you when it is.
                            </>
                        )}
                    </SuccessMsg>
                    <p style={{ color: '#666', textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem' }}>
                        Didn't receive it?{' '}
                        <ResendLink onClick={handleResend}>
                            {resending ? 'Sending...' : 'Resend email'}
                        </ResendLink>
                    </p>
                    {resendResult && (
                        <p style={{
                            color: resendResult.ok ? '#4ade80' : '#ff6b6b',
                            textAlign: 'center',
                            marginTop: '0.75rem',
                            fontSize: '0.85rem',
                        }}>
                            {resendResult.text}
                        </p>
                    )}
                </Card>
            </Container>
        );
    }

    return (
        <Container>
            <Card>
                <Title>{club ? 'Register Your Club' : 'Create Account'}</Title>
                <Subtitle>
                    {signedIn
                        ? 'Tell us about your club'
                        : club
                            ? 'Set up your judo club on JudoQuiz'
                            : 'Join the judo community'}
                </Subtitle>
                <Form onSubmit={handleSubmit}>
                    {error && <ErrorMsg>{error}</ErrorMsg>}
                    {!signedIn && (
                        <>
                            {club && <SectionLabel>You</SectionLabel>}
                            <Input
                                type="text"
                                placeholder={club ? 'Your full name' : 'Full Name'}
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                            <Input
                                type="email"
                                placeholder="Email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                            <Input
                                type="password"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                            <Input
                                type="password"
                                placeholder="Confirm Password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                            />
                        </>
                    )}
                    {club && (
                        <>
                            {!signedIn && <SectionLabel>Your club</SectionLabel>}
                            <Input
                                type="text"
                                placeholder="Club name"
                                value={clubName}
                                onChange={(e) => setClubName(e.target.value)}
                                maxLength={100}
                                required
                            />
                            <Input
                                type="text"
                                placeholder="City (optional)"
                                value={clubCity}
                                onChange={(e) => setClubCity(e.target.value)}
                                maxLength={100}
                            />
                            <TextArea
                                placeholder="Anything that helps us verify the club, such as a website or your federation (optional)"
                                value={clubNotes}
                                onChange={(e) => setClubNotes(e.target.value)}
                                maxLength={1000}
                            />
                            <Hint>
                                You'll be the coach of the club and can start adding students and events as soon
                                as you've confirmed your email. We review every new club before it appears in the
                                public club list, so nobody else can find or join it until then.
                            </Hint>
                        </>
                    )}
                    <Button type="submit" disabled={submitting}>
                        {submitting
                            ? (signedIn ? 'Sending...' : 'Creating account...')
                            : (signedIn ? 'Send application' : club ? 'Register club' : 'Sign Up')}
                    </Button>
                </Form>
                {!signedIn && (
                    <BottomLink>
                        {club ? (
                            <>Just want to train? <Link to="/register">Create a personal account</Link></>
                        ) : (
                            <>Run a judo club? <Link to="/register-club">Register your club</Link></>
                        )}
                    </BottomLink>
                )}
                {!signedIn && (
                    <BottomLink style={{ marginTop: '0.5rem' }}>
                        Already have an account? <Link to="/login">Sign In</Link>
                    </BottomLink>
                )}
            </Card>
        </Container>
    );
}
