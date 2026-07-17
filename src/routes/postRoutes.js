const express = require('express');
const postController = require('../controllers/postController');
const authMiddleware = require('../middlewares/authMiddleware');
const { validateCreatePost } = require('../middlewares/validationMiddleware');

const router = express.Router();

// GET /api/publicaciones  (público)
router.get('/', postController.getAll);

// POST /api/publicaciones  (protegido)
router.post('/', authMiddleware, validateCreatePost, postController.create);

module.exports = router;
