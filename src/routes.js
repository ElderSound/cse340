
import express from 'express';

// Import controller functions
import { showHomePage } from './controllers/index.js';

import {
    showOrganizationsPage,
    showOrganizationDetailsPage,
    showNewOrganizationForm,
    processNewOrganizationForm,
    showEditOrganizationForm,
    processEditOrganizationForm,
    organizationValidation
} from './controllers/organizations.js';

import {
    showProjectsPage,
    showProjectDetailsPage,
    showNewProjectForm,
    processNewProjectForm,
    showEditProjectForm,
    processEditProjectForm,
    projectValidation,
    processAddProjectVolunteer,
    processRemoveProjectVolunteer
} from './controllers/projects.js';

import {
    showCategoriesPage,
    showCategoryDetailsPage,
    showAssignCategoriesForm,
    processAssignCategoriesForm,
    showNewCategoryForm,
    processNewCategoryForm,
    showEditCategoryForm,
    processEditCategoryForm,
    categoryValidation
} from './controllers/categories.js';

// W05 - User registration, login, dashboard, and authorization
import {
    showUserRegistrationForm,
    processUserRegistrationForm,
    showLoginForm,
    processLoginForm,
    processLogout,
    requireLogin,
    requireRole,
    showDashboard,
    showUsersPage
} from './controllers/users.js';

import { testErrorPage } from './controllers/errors.js';

// Create Express router
const router = express.Router();

/**
 * Routes
 */

// Render the home page
router.get('/', showHomePage);

// Render the organizations page
router.get('/organizations', showOrganizationsPage);

// Render the details of a specific organization
router.get('/organization/:id', showOrganizationDetailsPage);

// Render the new organization form
router.get('/new-organization', requireRole('admin'), showNewOrganizationForm);

// Handle new organization form submission
router.post('/new-organization', requireRole('admin'), organizationValidation, processNewOrganizationForm);

// Render the edit organization form
router.get('/edit-organization/:id', requireRole('admin'), showEditOrganizationForm);

// Handle edit organization form submission
router.post('/edit-organization/:id', requireRole('admin'), organizationValidation, processEditOrganizationForm);

// Render the upcoming projects page
router.get('/projects', showProjectsPage);

// Render the details of a specific project
router.get('/project/:id', showProjectDetailsPage);

// Render the new project form
router.get('/new-project', requireRole('admin'), showNewProjectForm);

// Handle new project form submission
router.post('/new-project', requireRole('admin'), projectValidation, processNewProjectForm);

// Render the edit project form
router.get('/edit-project/:id', requireRole('admin'), showEditProjectForm);

// Handle edit project form submission
router.post('/edit-project/:id', requireRole('admin'), projectValidation, processEditProjectForm);

// Render the categories page
router.get('/categories', showCategoriesPage);

// Render the details of a specific category
router.get('/category/:id', showCategoryDetailsPage);

// Render the new category form
router.get('/new-category', requireRole('admin'), showNewCategoryForm);

// Handle new category form submission
router.post('/new-category', requireRole('admin'), categoryValidation, processNewCategoryForm);

// Render the edit category form
router.get('/edit-category/:id', requireRole('admin'), showEditCategoryForm);

// Handle edit category form submission
router.post('/edit-category/:id', requireRole('admin'), categoryValidation, processEditCategoryForm);

// Render the assign categories form
router.get('/assign-categories/:projectId', requireRole('admin'), showAssignCategoriesForm);

// Handle category assignments
router.post('/assign-categories/:projectId', requireRole('admin'), processAssignCategoriesForm);


// ========================================
// W05 - User Registration
// ========================================

// Render the user registration form
router.get('/register', showUserRegistrationForm);

// Handle user registration form submission
router.post('/register', processUserRegistrationForm);


// ========================================
// W05 - User Login
// ========================================

// Render the login form
router.get('/login', showLoginForm);

// Handle login form submission
router.post('/login', processLoginForm);

// Handle user logout
router.get('/logout', processLogout);


// ========================================
// W05 - Protected Dashboard
// ========================================

// Render the dashboard for logged-in users
router.get('/dashboard', requireLogin, showDashboard);


// ========================================
// W05 Assignment - Users List
// ========================================

// Render the registered users page for administrators only
router.get('/users', requireRole('admin'), showUsersPage);


// ========================================
// W06 - Additional Feature: Volunteering
// ========================================

// Register the logged-in user as a project volunteer
router.post('/project/:id/volunteer', requireLogin, processAddProjectVolunteer);

// Remove the logged-in user from a project
router.post('/project/:id/remove-volunteer', requireLogin, processRemoveProjectVolunteer);


// Test route for 500 errors
router.get('/test-error', testErrorPage);

export default router;
