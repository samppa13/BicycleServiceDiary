import type React from 'react'
import { useState } from 'react'
import { validatePassword } from '../validators/passwordValidation'
import { Button, Form } from 'react-bootstrap'

interface PasswordFieldProps {
    password: string,
    handlePassword: (password: string) => void
}

const PasswordField: React.FC<PasswordFieldProps> = ({ password, handlePassword }) => {
    const [showPassword, setShowPassword] = useState<boolean>(false)
    const validation = validatePassword(password)

    // Render the password input and display password requirements
    return (
        <Form.Group className='mb-4' controlId='password'>
            <Form.Label>Password</Form.Label>
            <Form.Control
                type={showPassword ? 'text' : 'password'}
                name='password'
                autoComplete='new-password'
                onChange={(event) => handlePassword(event.target.value)}
                value={password}
                required
            />
            <Button
                type='button'
                size='sm'
                className='rp-btn-primary rp-show-password'
                onClick={() => setShowPassword(!showPassword)}
            >
                {showPassword ? 'Hide password' : 'Show password'}
            </Button>
            <ul className='rp-requirements'>
                {[
                    'At least 8 characters',
                    'At least one lowercase letter',
                    'At least one uppercase letter',
                    'At least one number',
                    'At least one special character'
                ].map((requirement) => {
                    const passed = !validation.errors.includes(requirement)

                    return (
                        <li
                            key={requirement}
                            className={`rp-requirement${passed ? ' rp-requirement-passed' : ''}`}
                        >
                            <span className='rp-requirement-icon' aria-hidden='true'>
                                {passed ? '✓' : '○'}
                            </span>
                            <span>
                                {requirement}
                                <span className='visually-hidden'>
                                    {passed ? ' (met)' : ' (not met)'}
                                </span>
                            </span>
                        </li>
                    )
                })}
            </ul>
        </Form.Group>
    )
}

export default PasswordField