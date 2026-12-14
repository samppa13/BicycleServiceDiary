import { API_BASE } from '../config'
import '../styles/RegisterPage.css'
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PasswordField from '../components/PasswordField'
import { validatePassword } from '../validators/passwordValidation'
import { useAuth } from '../hooks/useAuth'
import { Alert, Button, Container, Form, Spinner } from 'react-bootstrap'

const RegisterPage = () => {
    const [username, setUsername] = useState<string>('')
    const [password, setPassword] = useState<string>('')
    const [message, setMessage] = useState<string>('')

    const navigate = useNavigate()
    const { user, loading, logout } = useAuth()

    // Show loading text if auth is still loading
    if (loading) {
        return (
            <div className='register-page'>
                <Container className='rp-container'>
                    <div className='d-flex align-items-center gap-2 rp-loading'>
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
            <div className='register-page'>
                <Container className='rp-container'>
                    <div className='rp-panel'>
                        <p className='rp-text'>
                            You are logged in as {user.username}, you must log out before you can register a new user.
                        </p>
                        <div className='rp-actions'>
                            {/* Navigate back to home */}
                            <Button className='rp-btn-primary' onClick={() => navigate('/')}>
                                Cancel
                            </Button>
                            {/* Logout current user */}
                            <Button className='rp-btn-primary' onClick={() => logout()}>
                                Logout
                            </Button>
                        </div>
                    </div>
                </Container>
            </div>
        )
    }

    // Function to handle user registration
    const handleRegister = async (event: React.FormEvent) => {
        event.preventDefault()

        if (username.trim().length < 3 || username.trim().length > 25) {
            setMessage('Username must be 3-25 characters long')
            return
        }

        const passwordValidation = validatePassword(password)
        if (!passwordValidation.isValid) {
            setMessage('Password does not meet the requirements')
            return
        }

        try {
            const response: Response = await fetch(`${API_BASE}/api/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    username,
                    password
                })
            })

            const data = await response.json()
            if (!response.ok) {
                const errorMessage =
                    data.error
                    || data.errors?.map((error: { msg: string }) => error.msg).join(', ')
                    || 'Registration failed'
                throw new Error(errorMessage)
            }

            setMessage(data.message)
            setUsername('')
            setPassword('')
            setTimeout(() => {
                navigate('/login')
            }, 2000)
        } catch (error: unknown) {
            setMessage(error instanceof Error
                ? error.message
                : 'Registration failed'
            )
        }
    }

    // Render the registration form and messages
    return (
        <div className='register-page'>
            <Container className='rp-container'>
                <div className='rp-panel'>
                    <h2 className='rp-title'>
                        Register
                    </h2>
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
                    <Form onSubmit={handleRegister}>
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
                        <PasswordField password={password} handlePassword={setPassword}/>
                        <Button className='rp-btn-primary rp-submit' type='submit'>Register</Button>
                    </Form>
                </div>
            </Container>
        </div>
    )
}

export default RegisterPage
