import '../styles/LoginPage.css'
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Alert, Button, Container, Form, Spinner } from 'react-bootstrap'

const LoginPage = () => {
    const [username, setUsername] = useState<string>('')
    const [password, setPassword] = useState<string>('')
    const [message, setMessage] = useState<string>('')

    const navigate = useNavigate()
    const { user, loading, login, logout } = useAuth()

    // Show loading text if auth is still loading
    if (loading) {
        return (
            <div className='login-page'>
                <Container className='lp-container'>
                    <div className='d-flex align-items-center gap-2 lp-loading'>
                        <Spinner animation='border' size='sm' />
                        <span>Loading...</span>
                    </div>
                </Container>
            </div>
        )
    }

    // If user is already logged in, show info and options
    if (user) {
        return (
            <div className='login-page'>
                <Container className='lp-container'>
                    <div className='lp-panel'>
                        <p className='lp-text'>
                            You are logged in as {user.username}, you must log out before you can log in as another user.
                        </p>
                        <div className='lp-actions'>
                            {/* Navigate back to home */}
                            <Button className='lp-btn-primary' onClick={() => navigate('/')}>
                                Cancel
                            </Button>
                            {/* Logout current user */}
                            <Button className='lp-btn-primary' onClick={() => logout()}>
                                Logout
                            </Button>
                        </div>
                    </div>
                </Container>
            </div>
        )
    }

    // Function to handle form submission and login
    const handleLogin = async (event: React.FormEvent) => {
        event.preventDefault()
        setMessage('')

        try {
            await login(username, password)
            navigate('/')
        } catch (error: unknown) {
            setMessage(error instanceof Error
                ? error.message
                : 'Login failed'
            )
        }
    }

    return (
        <div className='login-page'>
            <Container className='lp-container'>
                <div className='lp-panel'>
                    <h2 className='lp-title'>
                        Sign in
                    </h2>
                    {/* Show error message if exists */}
                    {
                        message
                        && <Alert
                            variant={
                                message === 'User registered successfully'
                                    ? 'success'
                                    : 'danger'
                            }
                        >
                            {message}
                        </Alert>
                    }
                    {/* Login form */}
                    <Form onSubmit={handleLogin}>
                        <Form.Group className='mb-3' controlId='username'>
                            <Form.Label>Username</Form.Label>
                            <Form.Control
                                type='text'
                                name='username'
                                autoComplete='username'
                                autoCapitalize='none'
                                onChange={(event) => setUsername(event.target.value)}
                                value={username}
                                required
                            />
                        </Form.Group>
                        <Form.Group className='mb-4' controlId='password'>
                            <Form.Label>Password</Form.Label>
                            <Form.Control
                                type='password'
                                name='password'
                                autoComplete='current-password'
                                onChange={(event) => setPassword(event.target.value)}
                                value={password}
                                required
                            />
                        </Form.Group>
                        {/* Submit button */}
                        <Button className='lp-btn-primary lp-submit' type='submit'>Login</Button>
                    </Form>
                </div>
            </Container>
        </div>
    )
}

export default LoginPage
