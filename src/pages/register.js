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

// A link that looks like the primary button.
const LinkButton = styled(Button).attrs({ as: Link })`
    display: block;
    text-align: center;
    text-decoration: none;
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

// Account sign-up. It never takes a club: a club is registered from a signed-in
// account once the email address is confirmed (see RegisterClub), so that
// nobody can create one anonymously.
function SignUp() {
    useSeo({
        title: 'Create an account | JudoQuiz',
        description: 'Account page on JudoQuiz, the free judo technique quiz.',
        path: '/register',
        noindex: true,
    });

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [resending, setResending] = useState(false);
    const [resendResult, setResendResult] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }
        if (password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        setSubmitting(true);
        try {
            await apiRequest('/auth/register', {
                method: 'POST',
                body: JSON.stringify({ email, password, name }),
            });
            setSubmitted(true);
        } catch (err) {
            setError(err.message || 'Registration failed');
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

    if (submitted) {
        return (
            <Container>
                <Card>
                    <Title>Check Your Email</Title>
                    <SuccessMsg>
                        We sent a verification link to <strong>{email}</strong>.
                        <br /><br />
                        Click the link in the email to verify your account.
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
                <Title>Create Account</Title>
                <Subtitle>Join the judo community</Subtitle>
                <Form onSubmit={handleSubmit}>
                    {error && <ErrorMsg>{error}</ErrorMsg>}
                    <Input
                        type="text"
                        placeholder="Full Name"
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
                    <Button type="submit" disabled={submitting}>
                        {submitting ? 'Creating account...' : 'Sign Up'}
                    </Button>
                </Form>
                <BottomLink>
                    Run a judo club? Create your account and confirm your email first. You can then register
                    your club from your profile.
                </BottomLink>
                <BottomLink style={{ marginTop: '0.5rem' }}>
                    Already have an account? <Link to="/login">Sign In</Link>
                </BottomLink>
            </Card>
        </Container>
    );
}

// "Register your club". Only a signed-in account can do this, and signing in
// needs a confirmed email, so a club always has a verified person behind it.
// The club is private until a JudoQuiz admin approves it, but its owner becomes
// its coach straight away and can start filling it in.
function RegisterClub() {
    useSeo({
        title: 'Register your club | JudoQuiz',
        description: 'Account page on JudoQuiz, the free judo technique quiz.',
        path: '/register-club',
        noindex: true,
    });

    const { user, loading: authLoading, refreshUser } = useAuth();

    const [clubName, setClubName] = useState('');
    const [clubCity, setClubCity] = useState('');
    const [clubNotes, setClubNotes] = useState('');
    const [error, setError] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            const data = await apiRequest('/user/apply-club', {
                method: 'POST',
                body: JSON.stringify({ club_name: clubName, club_city: clubCity, club_notes: clubNotes }),
            });
            // Starting a club makes them its coach, so the server sends a new
            // token that says so. Without it the old one would be refused.
            if (data?.token) localStorage.setItem('token', data.token);
            // Show the success screen before the user is refreshed: once they
            // are a coach, the "already a coach" notice below would flash first.
            setSubmitted(true);
            await refreshUser();
        } catch (err) {
            setError(err.message || 'Could not send the application');
        }
        setSubmitting(false);
    };

    // Avoid flashing the sign-in prompt at someone whose session is still loading.
    if (authLoading) return null;

    if (!user) {
        return (
            <Container>
                <Card>
                    <Title>Register Your Club</Title>
                    <Subtitle>You need an account first</Subtitle>
                    <InfoMsg>
                        Clubs are registered from your own account, so we know who is behind them.
                        <br /><br />
                        Create an account, confirm your email, then register your club from your profile.
                    </InfoMsg>
                    <Form as="div" style={{ marginTop: '1.2rem' }}>
                        <LinkButton to="/register">Create an account</LinkButton>
                    </Form>
                    <BottomLink>
                        Already have an account? <Link to="/login">Sign In</Link>
                    </BottomLink>
                </Card>
            </Container>
        );
    }

    if (!submitted && user.club_application?.status === 'pending') {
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

    if (submitted) {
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

    if (user.role !== 'student') {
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

    return (
        <Container>
            <Card>
                <Title>Register Your Club</Title>
                <Subtitle>Tell us about your club</Subtitle>
                <Form onSubmit={handleSubmit}>
                    {error && <ErrorMsg>{error}</ErrorMsg>}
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
                        You'll be the coach of the club and can start adding students and events right away.
                        We review every new club before it appears in the public club list, so nobody else
                        can find or join it until then.
                    </Hint>
                    <Button type="submit" disabled={submitting}>
                        {submitting ? 'Sending...' : 'Send application'}
                    </Button>
                </Form>
            </Card>
        </Container>
    );
}

// /register is the account sign-up, /register-club the club application.
export default function Register({ club = false }) {
    return club ? <RegisterClub /> : <SignUp />;
}
