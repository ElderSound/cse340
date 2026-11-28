
import {
    getAllCategories,
    getCategoryDetails,
    getCategoriesByProjectId,
    updateCategoryAssignments,
    createCategory,
    updateCategory
} from '../models/categories.js';

import {
    getProjectsByCategoryId,
    getProjectDetails
} from '../models/projects.js';

import { body, validationResult } from 'express-validator';

/*
 * Service categories controller
 */

// Render the categories page
const showCategoriesPage = async (req, res, next) => {
    try {
        // Retrieve all service project categories
        const categories = await getAllCategories();

        const title = 'Service Project Categories';

        // Render the categories list
        res.render('categories', { title, categories });

    } catch (error) {
        next(error);
    }
};

/*
 * Render the details page for a specific category.
 */
const showCategoryDetailsPage = async (req, res, next) => {
    try {
        // Get the category ID from the URL
        const categoryId = req.params.id;

        // Retrieve category details
        const category = await getCategoryDetails(categoryId);

        // Return 404 if the category does not exist
        if (!category) {
            const err = new Error('Category Not Found');
            err.status = 404;
            return next(err);
        }

        // Retrieve projects associated with this category
        const projects = await getProjectsByCategoryId(categoryId);

        const title = category.name;

        // Render the category details page
        res.render('category', {
            title,
            category,
            projects
        });

    } catch (error) {
        next(error);
    }
};

/*
 * Render the form to assign categories to a service project.
 */
const showAssignCategoriesForm = async (req, res, next) => {
    try {
        const projectId = req.params.projectId;

        const projectDetails = await getProjectDetails(projectId);

        // Return 404 if the project does not exist
        if (!projectDetails) {
            const err = new Error('Project Not Found');
            err.status = 404;
            return next(err);
        }

        const categories = await getAllCategories();

        // W04: I use the existing getCategoriesByProjectId model function.
        const assignedCategories = await getCategoriesByProjectId(projectId);

        const title = 'Assign Categories to Project';

        res.render('assign-categories', {
            title,
            projectId,
            projectDetails,
            categories,
            assignedCategories
        });

    } catch (error) {
        next(error);
    }
};

/*
 * Process the category assignment form submission.
 */
const processAssignCategoriesForm = async (req, res, next) => {
    try {
        const projectId = req.params.projectId;
        const selectedCategoryIds = req.body.categoryIds || [];

        // Ensure selectedCategoryIds is an array
        const categoryIdsArray = Array.isArray(selectedCategoryIds)
            ? selectedCategoryIds
            : [selectedCategoryIds];

        await updateCategoryAssignments(projectId, categoryIdsArray);

        req.flash('success', 'Categories updated successfully.');

        res.redirect(`/project/${projectId}`);

    } catch (error) {
        next(error);
    }
};

// Validate category names for create and edit forms
const categoryValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Category name is required')
        .isLength({ min: 3, max: 100 })
        .withMessage('Category name must be between 3 and 100 characters')
];

// Render the new category form
const showNewCategoryForm = async (req, res, next) => {
    try {
        const title = 'Add New Category';

        res.render('new-category', { title });

    } catch (error) {
        next(error);
    }
};

// Process the new category form submission
const processNewCategoryForm = async (req, res, next) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            errors.array().forEach((error) => {
                req.flash('error', error.msg);
            });

            return res.redirect('/new-category');
        }

        const { name } = req.body;

        const categoryId = await createCategory(name);

        req.flash('success', 'Category added successfully!');

        res.redirect(`/category/${categoryId}`);

    } catch (error) {
        next(error);
    }
};

// Render the edit category form
const showEditCategoryForm = async (req, res, next) => {
    try {
        const categoryId = req.params.id;

        const category = await getCategoryDetails(categoryId);

        if (!category) {
            const err = new Error('Category Not Found');
            err.status = 404;
            return next(err);
        }

        const title = 'Edit Category';

        res.render('edit-category', {
            title,
            category
        });

    } catch (error) {
        next(error);
    }
};

// Process the edit category form submission
const processEditCategoryForm = async (req, res, next) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            errors.array().forEach((error) => {
                req.flash('error', error.msg);
            });

            return res.redirect(`/edit-category/${req.params.id}`);
        }

        const categoryId = req.params.id;
        const { name } = req.body;

        await updateCategory(categoryId, name);

        req.flash('success', 'Category updated successfully!');

        res.redirect(`/category/${categoryId}`);

    } catch (error) {
        next(error);
    }
};

export {
    showCategoriesPage,
    showCategoryDetailsPage,
    showAssignCategoriesForm,
    processAssignCategoriesForm,
    showNewCategoryForm,
    processNewCategoryForm,
    showEditCategoryForm,
    processEditCategoryForm,
    categoryValidation
};
