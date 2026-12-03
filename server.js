
import express from 'express';
import session from 'express-session';

import { fileURLToPath } from 'url';
import path from 'path';

// Import PostgreSQL database connection
import { testConnection } from './src/models/db.js';

// Import application routes
import router from './src/routes.js';

// Import flash message middleware
import flash from './src/middleware/flash.js';

// Define the application environment
const NODE_ENV = process.env.NODE_ENV?.toLowerCase() || 'production';

// Define the port number the server will listen on
const PORT = process.env.PORT || 3000;

// Get the session secret from environment variables
const SESSION_SECRET = process.env.SESSION_SECRET;

// Get the full path of server.js
const __filename = fileURLToPath(import.meta.url);

// Get the directory containing server.js
const __dirname = path.dirname(__filename);

// Express app instance
const app = express();

/*
 * Configure Express middleware
 */

// Set up session management
app.use(session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 60 * 60 * 1000 } // Session expires after 1 hour
}));

// Use flash message middleware
app.use(flash);

// Allow Express to receive and process POST form data
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, 'public')));

// Set EJS as the template engine
app.set('view engine', 'ejs');

// Set the directory for EJS templates
app.set('views', path.join(__dirname, 'src/views'));

// Middleware to log all incoming requests
app.use((req, res, next) => {
    if (NODE_ENV === 'development') {
        console.log(`${req.method} ${req.url}`);
    }

    next(); // Pass control to the next middleware or route
});

// Middleware to make NODE_ENV available to all templates
app.use((req, res, next) => {
    // W05 - Check if the user is logged in
    res.locals.isLoggedIn = false;

    if (req.session && req.session.user) {
        res.locals.isLoggedIn = true;
    }

    // W05 - Make the current user and role available to all templates
    res.locals.user = req.session?.user || null;

    res.locals.NODE_ENV = NODE_ENV;

    next();
});


/*
 * Routes
 */

// Use the imported router to handle application routes
app.use(router);


/*
 * Configure error handling middleware
 */

// Catch-all route for 404 errors
app.use((req, res, next) => {
    const err = new Error('Page Not Found');
    err.status = 404;

    next(err);
});

// Global error handler
app.use((err, req, res, next) => {
    // Log error details for debugging
    console.error('Error occurred:', err.message);
    console.error('Stack trace:', err.stack);

    // Determine status and template
    const status = err.status || 500;
    const template = status === 404 ? '404' : '500';

    // Prepare data for the template
    const context = {
        title: status === 404 ? 'Page Not Found' : 'Server Error',
        error: err.message,
        stack: err.stack
    };

    // Render the appropriate error template
    res.status(status).render(`errors/${template}`, context);
});


/*
 * Start the Express server
 * Test the PostgreSQL database connection
 */

app.listen(PORT, async () => {
    try {
        // Verify the database connection
        await testConnection();

        // Display server information
        console.log(`Server is running at http://127.0.0.1:${PORT}`);
        console.log(`Environment: ${NODE_ENV}`);

    } catch (error) {
        console.error('Error connecting to the database:', error);
    }
});
