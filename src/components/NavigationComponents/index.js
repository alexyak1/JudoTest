import React from "react";
import {
    Nav,
    NavLogo,
    NavLink,
    NavMenu,
} from "./NavbarElements.js";
import styled from "styled-components";
import logo from "./../../../src/logo.png";
import { useAuth } from "../../hooks/useAuth";

const LogoImage = styled.img`
    height: 50px;
    width: auto;
    max-width: 150px;
`;

const LogoutBtn = styled.span`
    color: #a0a0a0;
    display: flex;
    align-items: center;
    padding: 0.8rem 1rem;
    cursor: pointer;
    font-weight: 500;
    transition: color 0.3s ease-in-out;
    font-family: 'Inter', sans-serif;

    &:hover {
        color: #ff6b6b;
    }

    @media screen and (max-width: 768px) {
        padding: 0.5rem;
        font-size: 0.9rem;
    }
`;

// The one call to action in the bar, so it is a filled pill rather than a link.
const SignUpLink = styled(NavLink)`
    height: auto;
    padding: 0.5rem 1.1rem;
    border-radius: 999px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #ffffff;
    font-weight: 600;
    white-space: nowrap;

    &:hover,
    &.active {
        color: #ffffff;
        opacity: 0.9;
    }

    @media screen and (max-width: 768px) {
        padding: 0.3rem 0.75rem;
        font-size: 0.85rem;
        margin-right: 0.3rem;
    }
`;

const Navbar = () => {
    const { isAuthenticated, user, logout } = useAuth();

    return (
        <Nav>
            <NavLogo to="/techniques" aria-label="Go to Techniques Page">
                <LogoImage src={logo} alt="Judo Techniques Logo" />
            </NavLogo>

            {/* Signed out there is one more item, so on a phone the menu wraps;
                keep the wrapped row tucked to the right rather than under the logo. */}
            <NavMenu $wrapEnd={!isAuthenticated}>
                <NavLink to="/quiz">
                    Quiz
                </NavLink>
                <NavLink to="/techniques">
                    Techniques
                </NavLink>
                <NavLink to="/kata">
                    Kata
                </NavLink>
                <NavLink to="/randori">
                    Timer
                </NavLink>
                {isAuthenticated ? (
                    <>
                        <NavLink to="/account">
                            {user?.name || 'Account'}
                        </NavLink>
                        <LogoutBtn onClick={logout}>
                            Logout
                        </LogoutBtn>
                    </>
                ) : (
                    <>
                        <NavLink to="/login">
                            Login
                        </NavLink>
                        <SignUpLink to="/register">
                            Sign up
                        </SignUpLink>
                    </>
                )}
            </NavMenu>
        </Nav>
    );
};

export default Navbar;
