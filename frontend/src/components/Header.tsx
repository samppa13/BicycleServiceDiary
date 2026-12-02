import '../styles/Header.css'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Container, Nav, Navbar } from 'react-bootstrap'
import 'bootstrap/dist/css/bootstrap.min.css'

const Header = () => {
    const navigate = useNavigate()
    const { user, logout } = useAuth()

    // Logout user and redirect to home page
    const handleLogout = () => {
        logout()
        navigate('/')
    }

    // Render navigation bar
    return (
        <div className='header'>
            <Navbar bg='dark' data-bs-theme='dark' expand='md' collapseOnSelect>
                <Container>
                    <Navbar.Brand href='/'>Bicycle Service Diary App</Navbar.Brand>
                    <Navbar.Toggle aria-controls='basic-navbar-nav' />
                    <Navbar.Collapse id='basic-navbar-nav'>
                        <Nav className='ms-auto'>
                            {user
                                ? (
                                    <>
                                        {/* Render links for logged in user */}
                                        <Nav.Link href='/bicycles'>
                                            Bicycles
                                        </Nav.Link>
                                        <Nav.Link href='/maintenances'>
                                            Maintenances
                                        </Nav.Link>
                                        <Nav.Link eventKey='logout' onClick={handleLogout}>
                                            Logout
                                        </Nav.Link>
                                    </>
                                )
                                : (
                                    <>
                                        {/* Render links for guest user */}
                                        <Nav.Link href='/login'>
                                            Login
                                        </Nav.Link>
                                        <Nav.Link href='/register'>
                                            Register
                                        </Nav.Link>
                                    </>
                                )
                            }
                        </Nav>
                    </Navbar.Collapse>
                </Container>
            </Navbar>
        </div>
    )
}

export default Header
