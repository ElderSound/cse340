
import bcrypt from 'bcrypt';
import { createUser, authenticateUser, getAllUsers } from '../models/users.js';
import { getVolunteerProjectsByUserId } from '../models/projects.js';

// ========================================
// User Registration
// ========================================

// Show the user registration form
const showUserRegistrationForm = (req, res) => {
    res.render('register', { title: 'Register' });
};

// Process the user registration form submission
const processUserRegistrationForm = async (req, res) => {
    const { name, email, password } = req.body;

    try {
        // Hash the password before storing it
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Create the user in the database
        const userId = await createUser(name, email, passwordHash);

        if (process.env.ENABLE_SQL_LOGGING === 'true') {
            console.log('Registered user with ID:', userId);
        }

        // Redirect to the login page after successful registration
        req.flash('success', 'Registration successful! Please log in.');
        res.redirect('/login');

    } catch (error) {
        console.error('Error registering user:', error);

        req.flash('error', 'An error occurred during registration. Please try again.');
        res.redirect('/register');
    }
};


// ========================================
// User Login
// ========================================

// Show the login form
const showLoginForm = (req, res) => {
    res.render('login', { title: 'Login' });
};

// Process the login form submission
const processLoginForm = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await authenticateUser(email, password);

        if (user) {
            // Store user information in the session
            req.session.user = user;

            req.flash('success', 'Login successful!');

            if (res.locals.NODE_ENV === 'development') {
                console.log('User logged in:', user);
            }

            // Redirect to the protected dashboard
            res.redirect('/dashboard');

        } else {
            req.flash('error', 'Invalid email or password.');
            res.redirect('/login');
        }

    } catch (error) {
        console.error('Error during login:', error);

        req.flash('error', 'An error occurred during login. Please try again.');
        res.redirect('/login');
    }
};

// Process user logout
const processLogout = (req, res) => {
    // I chose the course sample's session cleanup to preserve logout flash messages.
    if (req.session && req.session.user) {
        delete req.session.user;
    }

    req.flash('success', 'Logout successful!');
    res.redirect('/login');
};


// ========================================
// Protected Routes
// ========================================

// Require a logged-in user
const requireLogin = (req, res, next) => {
    if (!req.session || !req.session.user) {
        req.flash('error', 'You must be logged in to access that page.');
        return res.redirect('/login');
    }

    next();
};

// Require a specific user role
const requireRole = (role) => {
    return (req, res, next) => {

        // Check if the user is logged in
        if (!req.session || !req.session.user) {
            req.flash('error', 'You must be logged in to access this page.');
            return res.redirect('/login');
        }

        // Check if the user has the required role
        if (req.session.user.role_name !== role) {
            req.flash('error', 'You do not have permission to access this page.');

            // W05 Assignment - Redirect non-admin users to the dashboard.
            // I kept the original redirect for other administrative routes.
            if (req.path === '/users') {
                return res.redirect('/dashboard');
            }

            return res.redirect('/');
        }

        // Allow access to the route
        next();
    };
};


// ========================================
// User Dashboard
// ========================================

// Show the dashboard for logged-in users
const showDashboard = async (req, res, next) => {
    try {
        const user = req.session.user;

        // W06 - Retrieve the user's volunteer projects
        const volunteerProjects = await getVolunteerProjectsByUserId(
            user.user_id
        );

        res.render('dashboard', {
            title: 'Dashboard',
            name: user.name,
            email: user.email,
            volunteerProjects
        });

    } catch (error) {
        next(error);
    }
};


// ========================================
// W05 Assignment - Users List
// ========================================

// Show all registered users for administrators
const showUsersPage = async (req, res, next) => {
    try {
        const users = await getAllUsers();

        res.render('users', {
            title: 'Registered Users',
            users
        });

    } catch (error) {
        next(error);
    }
};


// ========================================
// Exports
// ========================================

export {
    showUserRegistrationForm,
    processUserRegistrationForm,
    showLoginForm,
    processLoginForm,
    processLogout,
    requireLogin,
    requireRole,
    showDashboard,
    showUsersPage
};
